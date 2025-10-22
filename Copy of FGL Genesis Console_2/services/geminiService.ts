
import { GoogleGenAI } from "@google/genai";
import { FGL_DOCUMENTATION } from '../constants';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function* generateStoryStream(prompt: string): AsyncGenerator<string, void, unknown> {
    const fullPrompt = `${FGL_DOCUMENTATION}\nNow, using the FGL concepts, write a short story about: ${prompt}`;
    
    try {
        const result = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: fullPrompt
        });

        for await (const chunk of result) {
            // Ensure we are getting text chunks.
            // In a streaming response, some chunks might be empty or contain non-text data.
            if (chunk.text) {
                yield chunk.text;
            }
        }
    } catch (error) {
        console.error('Error in generateStoryStream:', error);
        yield 'An error occurred while communicating with the AI. Please check the console for details.';
    }
}
