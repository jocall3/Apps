import { GoogleGenAI, Type } from "@google/genai";
import type { AppConcept } from '../types';

if (!process.env.API_KEY) {
    // This is a placeholder for environments where process.env is not defined.
    // In a real build process (like Vite or Create React App), this would be handled.
    // For this environment, we'll define a dummy object.
    // The API_KEY is expected to be globally available in the final execution context.
    // @ts-ignore
    globalThis.process = { env: { API_KEY: '' } }; 
}


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const appConceptSchema = {
    type: Type.OBJECT,
    properties: {
        appName: {
            type: Type.STRING,
            description: "A creative and concise name for the mini-app concept."
        },
        summary: {
            type: Type.STRING,
            description: "A one-paragraph summary of the original webpage's purpose and content."
        },
        keyFeatures: {
            type: Type.ARRAY,
            description: "A list of 3 to 5 key features or components for the mini-app, described concisely.",
            items: { type: Type.STRING }
        },
        layoutDescription: {
            type: Type.STRING,
            description: "A brief, high-level description of the proposed visual layout and user flow for the mini-app."
        }
    },
    required: ["appName", "summary", "keyFeatures", "layoutDescription"]
};


export async function generateAppFromUrl(url: string): Promise<AppConcept> {
    const prompt = `
        You are a UI/UX expert and a senior software architect.
        Your task is to analyze the content and purpose of a webpage based on its URL: "${url}".
        Do not attempt to crawl the URL. Instead, use your existing knowledge of the web and the domain name to infer the page's content and typical structure.
        Based on your analysis, design a concept for a simplified, single-page 'mini-app' that captures the core essence of the webpage.
        For example, for a news article, the mini-app might be a clean reader view with key takeaways. For a product page, it might be an interactive spec sheet.
        Return your response in a JSON object that conforms to the provided schema.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: appConceptSchema,
            },
        });

        const jsonText = response.text.trim();
        // The Gemini API for JSON output can sometimes be wrapped in markdown backticks
        const cleanedJsonText = jsonText.replace(/^```json\s*|```$/g, '');
        
        const parsedJson = JSON.parse(cleanedJsonText);

        // Basic validation to ensure the parsed object matches the expected structure
        if (
            typeof parsedJson.appName === 'string' &&
            typeof parsedJson.summary === 'string' &&
            Array.isArray(parsedJson.keyFeatures) &&
            typeof parsedJson.layoutDescription === 'string'
        ) {
            return parsedJson as AppConcept;
        } else {
            throw new Error("Received malformed JSON data from the API.");
        }

    } catch (error) {
        console.error("Error generating app concept:", error);
        throw new Error("Failed to communicate with the AI model or parse its response.");
    }
}
