import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { ChatMessage } from '../types/index';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const callGenerativeModel = async (prompt: string, config: any) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: config,
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
        // Ensure the error is returned in a consistent JSON object format
        return { error: "Failed to generate data from AI", details: errorMessage };
    }
};

/**
 * Takes a user's natural language prompt and asks the AI to generate a
 * corresponding response schema for the Gemini API.
 */
export const generateSchemaFromPrompt = (prompt: string): Promise<any> => {
    const schemaGenerationPrompt = `
        You are an expert API designer. Based on the following user request, generate a valid JSON responseSchema object for the Google Gemini API.
        The schema must define the structure of the data the user wants.
        Only output the raw JSON schema object itself, with no surrounding text, markdown, or explanation.

        USER REQUEST: "${prompt}"
    `;
    
    // This call does not use a response schema itself, as it's generating one.
    // It relies on the model's ability to follow instructions and return valid JSON.
    return callGenerativeModel(schemaGenerationPrompt, { responseMimeType: "application/json" });
};

/**
 * Simulates an API call by sending the user's prompt along with the
 * AI-generated schema to get structured, realistic data.
 */
export const simulateApiCall = (prompt: string, schema: any): Promise<any> => {
    return callGenerativeModel(prompt, {
        responseMimeType: "application/json",
        responseSchema: schema,
    });
};

/**
 * Manages a conversational chat session with the AI assistant.
 */
export const continueChat = async (history: ChatMessage[]): Promise<string> => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a helpful AI assistant specializing in API design and JSON schemas. Help the user create prompts and schemas for their APIs. Keep your responses concise and helpful.',
        },
        history: history.slice(0, -1) // Send all but the last message
    });
    
    const lastMessage = history[history.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
        return "I'm sorry, something went wrong with the chat history.";
    }

    try {
        const response = await chat.sendMessage({ message: lastMessage.parts[0].text });
        return response.text;
    } catch (error) {
        console.error("Chat API Error:", error);
        return "Sorry, I had trouble processing that. Please try again.";
    }
};