
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisData } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || " " });

const analysisSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A concise, one-sentence summary of the file's purpose.",
        },
        keyComponents: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
                description: "A key function, class, or component name defined in this file."
            },
            description: "An array of key function, class, or component names defined in this file."
        },
        dependencies: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
                description: "A file name (e.g., 'utils.ts', 'apiService.js') that this file likely imports or depends on."
            },
            description: "An array of file names that this file likely imports or depends on."
        }
    },
    required: ["summary", "keyComponents", "dependencies"],
};

export const analyzeCodeWithGemini = async (fileName: string, fileContent: string): Promise<AnalysisData> => {
    
    const prompt = `
You are a code analysis expert. Analyze the provided code file and return a JSON object.
Do NOT include any markdown formatting like \`\`\`json in your response. Strictly return only the JSON object.

File Name: ${fileName}

Code:
---
${fileContent}
---
`;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: analysisSchema
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        // Basic validation
        if (parsedJson.summary && Array.isArray(parsedJson.keyComponents) && Array.isArray(parsedJson.dependencies)) {
            return parsedJson as AnalysisData;
        } else {
             throw new Error("AI response did not match the expected format.");
        }
        
    } catch (error) {
        console.error("Gemini API call failed:", error);
        if (error instanceof Error && error.message.includes('API_KEY')) {
            throw new Error("Invalid or missing API Key for Gemini.");
        }
        throw new Error("Failed to get a valid response from the AI model.");
    }
};
