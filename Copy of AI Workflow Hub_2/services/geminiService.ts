
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

export async function getChatStream(history: { role: 'user' | 'model', parts: { text: string }[] }[], newMessage: string) {
    const chat = ai.chats.create({ model, history });
    const result = await chat.sendMessageStream({ message: newMessage });
    return result;
}

export async function summarizeText(text: string): Promise<string> {
  const prompt = `Please provide a concise summary of the following text:\n\n---\n${text}\n---`;
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error summarizing text:", error);
    return "Sorry, I was unable to summarize the text.";
  }
}

export async function translateText(text: string, language: string): Promise<string> {
    const prompt = `Translate the following text to ${language}:\n\n---\n${text}\n---`;
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error translating text:", error);
        return `Sorry, I was unable to translate the text to ${language}.`;
    }
}
