
import { geminiService } from '../services/geminiService';
import { openaiService } from '../services/openaiService';
import type { DialogueEntry, ExperimentManifest, AppError, AppState } from '../types';
import React from 'react';

type Dispatch = React.Dispatch<any>;

const modelServices = {
    gemini: {
        standard: geminiService.generateText,
        streaming: geminiService.generateTextStream,
    },
    openai: {
        standard: openaiService.generateText,
        streaming: openaiService.generateTextStream,
    },
};

const renderTemplate = (template: string, claim: string) => template.replace(/{{claim}}/g, claim);

export async function runExperiment(
    claim: string,
    manifest: ExperimentManifest,
    dispatch: Dispatch
) {
    try {
        dispatch({ type: 'START_EXPERIMENT' });

        dispatch({
            type: 'ADD_DIALOGUE_ENTRY', payload: {
                id: crypto.randomUUID(),
                role: 'System',
                title: 'Experiment Initiated: Hypothesis Formulation',
                content: `The core claim under investigation is: "${claim}". The experiment will now proceed by posing structured questions to two AI personas, GPT and Gemini, to test the claim through adversarial dialogue.`
            }
        });
        await new Promise(res => setTimeout(res, 500));

        for (const step of manifest) {
            dispatch({ type: 'SET_CURRENT_STEP', payload: step.stepName });

            const promptText = renderTemplate(step.prompt, claim);
            const titleText = renderTemplate(step.title, claim);
            
            const initialEntry: DialogueEntry = {
                id: crypto.randomUUID(),
                role: step.persona,
                title: titleText,
                content: ''
            };
            dispatch({ type: 'ADD_DIALOGUE_ENTRY', payload: initialEntry });

            const service = modelServices[step.model] || modelServices.gemini;

            if (step.streaming) {
                const stream = service.streaming(promptText);
                for await (const chunk of stream) {
                    dispatch({ type: 'UPDATE_LAST_DIALOGUE_ENTRY', payload: { content: chunk } });
                }
            } else {
                const responseText = await service.standard(promptText);
                dispatch({ type: 'UPDATE_LAST_DIALOGUE_ENTRY', payload: { content: responseText, overwrite: true } });
            }
        }

        dispatch({ type: 'SET_CURRENT_STEP', payload: 'Observer is conducting a meta-analysis of the dialogue...' });
        
        // Correctly get the final dialogue state for analysis using a thunk-like dispatch
        dispatch((currentState: AppState) => {
            (async () => {
                try {
                    const analysisResult = await geminiService.generateAnalysis(currentState.dialogue);
                    dispatch({ type: 'SET_ANALYSIS', payload: analysisResult });
                } catch(analysisError) {
                     dispatch({ type: 'SET_ERROR', payload: analysisError as AppError });
                } finally {
                    dispatch({ type: 'SET_IS_LOADING', payload: false });
                    dispatch({ type: 'SET_CURRENT_STEP', payload: '' });
                }
            })();
        });

    } catch (error) {
        console.error("An error occurred during the experiment:", error);
        dispatch({ type: 'SET_ERROR', payload: error as AppError });
        dispatch({ type: 'SET_IS_LOADING', payload: false });
        dispatch({ type: 'SET_CURRENT_STEP', payload: '' });
    }
}
