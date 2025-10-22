
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import type { DialogueEntry, AnalysisResult, AppError } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const createError = (title: string, message: string): AppError => ({ title, message });

async function generateText(prompt: string): Promise<string> {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.5,
                topP: 0.95,
            }
        });
        return response.text.trim();
    } catch (error: any) {
        console.error("Gemini API Error (generateText):", error);
        throw createError(
            "Gemini API Error",
            `Failed to generate text. Please check the browser console for details. (Message: ${error.message || 'Unknown'})`
        );
    }
}

async function* generateTextStream(prompt: string): AsyncGenerator<string, void, unknown> {
    try {
        const responseStream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.5,
                topP: 0.95,
            }
        });

        for await (const chunk of responseStream) {
            yield chunk.text;
        }
    } catch (error: any) {
         console.error("Gemini API Error (generateTextStream):", error);
        throw createError(
            "Gemini Streaming Error",
            `Failed to stream text. Please check the browser console for details. (Message: ${error.message || 'Unknown'})`
        );
    }
}

async function generateAnalysis(dialogue: DialogueEntry[]): Promise<AnalysisResult> {
    const fullDialogueText = dialogue.map(d => `### ${d.role}: ${d.title}\n${d.content}`).join('\n\n---\n\n');

    const prompt = `
        You are a neutral, expert meta-observer AI. Your task is to analyze the preceding dialogue between two AI models, GPT (philosophical) and Gemini (operational), and produce a structured analysis.
        
        The full dialogue is as follows:
        ${fullDialogueText}

        Based on this dialogue, generate a JSON object with the following structure. Do not include any text outside the JSON object.
        - "factVsOpinion": A summary of how the AIs distinguished between empirically anchored statements and interpretive ones.
        - "paradoxAnalysis": An analysis of how paradoxes were handled, treating them as diagnostic tools.
        - "emergentSynthesis": A description of the superior, synthesized solution that emerged from the adversarial process.
        - "conclusion": A final, concise conclusion summarizing the key findings of the experiment.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        factVsOpinion: { type: Type.STRING },
                        paradoxAnalysis: { type: Type.STRING },
                        emergentSynthesis: { type: Type.STRING },
                        conclusion: { type: Type.STRING },
                    },
                    propertyOrdering: ["factVsOpinion", "paradoxAnalysis", "emergentSynthesis", "conclusion"],
                },
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error: any) {
        console.error("Gemini API Error (generateAnalysis):", error);
         throw createError(
            "Gemini Analysis Error",
            `The final analysis phase failed. The model may have returned an invalid response. Please check the browser console for details. (Message: ${error.message || 'Unknown'})`
        );
    }
}

async function generateNarrative(synthesis: string, genre: string): Promise<string> {
    const prompt = `
        You are Hermes, the master storyteller and translator for the MetaLab.
        Your task is to take a dense, abstract "Emergent Synthesis" from a debate and transmute it into a compelling, human-readable story in a specified genre.

        The Emergent Synthesis is: "${synthesis}"

        The chosen genre is: "${genre}"

        Now, weave a short, compelling narrative that embodies the core idea of the synthesis.
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
             config: {
                temperature: 0.7,
                topP: 0.9,
            }
        });
        return response.text.trim();
    } catch (error: any) {
        console.error("Gemini API Error (generateNarrative):", error);
        throw createError(
            "Narrative Generation Error",
            `Failed to generate the narrative. Please check the browser console. (Message: ${error.message || 'Unknown'})`
        );
    }
}


export const geminiService = {
    generateText,
    generateTextStream,
    generateAnalysis,
    generateNarrative,
};
