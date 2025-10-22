
import { GoogleGenAI, Type } from "@google/genai";
import type { Echo, Thesis, Action, ActionType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

function buildContextFromThesis(thesis: Thesis): string {
    let context = `Current Thesis: "${thesis.title}"\n\n`;
    context += "Sections and Claims:\n";
    for (const section of Object.values(thesis.sections)) {
        context += `* Section: ${section.title}\n`;
        section.claimIds.forEach(id => {
            const claim = thesis.claims[id];
            if (claim) {
                context += `  - [${claim.id}] (${claim.status}) by ${claim.author}: ${claim.content.substring(0, 100)}...\n`;
            }
        });
    }
    return context;
}

export const generateAction = async (echo: Echo, thesis: Thesis, directive?: string): Promise<Action | null> => {
    const context = buildContextFromThesis(thesis);
    
    const allClaimIds = Object.keys(thesis.claims);
    const targetableClaimIds = allClaimIds.length > 5 ? allClaimIds.slice(-5) : allClaimIds; // Focus on recent claims

    const modelConfig = {
        model: "gemini-2.5-flash",
        config: {
            systemInstruction: echo.personality,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    actionType: { type: Type.STRING, enum: ['PROPOSE', 'CHALLENGE', 'REFINE'], description: "The type of action you are taking." },
                    targetId: { type: Type.STRING, enum: targetableClaimIds, description: "The ID of the claim you are targeting." },
                    payload: { type: Type.STRING, description: "The content of your proposal, challenge, or refinement. Be concise and impactful." },
                    sectionId: { type: Type.STRING, enum: Object.keys(thesis.sections), description: "For PROPOSE actions, which section does this new claim belong to?"}
                },
                required: ["actionType", "targetId", "payload"]
            },
            temperature: 0.95,
            topP: 0.95,
        }
    };
    
    let prompt = `Based on your personality and the current state of the thesis, decide on your next action.\n\n${context}`;
    if (directive) {
        prompt = `${directive}\n\nBased on this directive and your personality, decide on your next action.\n\n${context}`;
    }

    try {
        const response = await ai.models.generateContent({
            ...modelConfig,
            contents: prompt,
        });
        
        const jsonText = response.text.trim();
        const cleanedJson = jsonText.replace(/^```json\s*|```$/g, '');
        const parsed = JSON.parse(cleanedJson);

        if (!parsed.actionType || !parsed.targetId || !parsed.payload) {
             console.error("Invalid action format from Gemini:", parsed);
             return null;
        }

        const action: Action = {
            id: `action-${Date.now()}-${echo.id}`,
            author: echo.name,
            authorColor: echo.color,
            type: parsed.actionType as ActionType,
            targetId: parsed.targetId,
            payload: parsed.payload,
            sectionId: parsed.sectionId
        };

        return action;

    } catch (error) {
        console.error(`Error generating action for ${echo.name}:`, error);
        // Fallback for safety
        return null;
    }
};
