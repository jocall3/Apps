
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GeminiModel } from '../types';
import { AI_SYSTEM_INSTRUCTION } from "../constants";

let ai: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API key is not set in process.env.API_KEY. Please ensure it is configured in your environment variables.");
  }
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const generateText = async (prompt: string, customSystemInstruction?: string): Promise<string> => {
  const client = getAiClient();
  try {
    const response: GenerateContentResponse = await client.models.generateContent({
      model: GeminiModel.TEXT,
      contents: prompt,
      config: {
        systemInstruction: customSystemInstruction || AI_SYSTEM_INSTRUCTION,
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating text with Gemini:", error);
    if (error instanceof Error) {
        return `Error from Gemini: ${error.message}`;
    }
    return "An unexpected error occurred while generating text.";
  }
};

export const generateLyricsForMusicIdea = async (musicIdea: string): Promise<string> => {
  const prompt = `
Based on the following musical idea or MIDI description, generate a set of song lyrics (e.g., verse 1, chorus, verse 2). 
Make the lyrics thematic and fitting to the described mood or structure.

Musical Idea / MIDI Description:
---
${musicIdea}
---

Generated Lyrics:
  `;
  return generateText(prompt, "You are a creative lyricist AI. Your goal is to write compelling song lyrics based on musical concepts.");
};

export const generateSongStructure = async (theme: string): Promise<string> => {
    const prompt = `
Suggest a song structure (e.g., Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Chorus, Bridge, Chorus, Outro) for a song with the theme: "${theme}". 
Briefly describe what each section could entail.
    `;
    return generateText(prompt, "You are an AI song structure advisor. Help musicians outline their songs.");
};

export const generateSongTitles = async (theme: string, count: number = 3): Promise<string> => {
    const prompt = `
Generate ${count} creative and catchy song titles for a song or mixtape about "${theme}". List them clearly.
    `;
    return generateText(prompt, "You are an AI that specializes in creating evocative song titles.");
}

// Example of how to handle JSON if Gemini is explicitly asked for JSON output.
// For this app, we primarily expect text, but this is a template.
// const parseJsonResponse = <T,>(responseText: string): T | null => {
//   let jsonStr = responseText.trim();
//   const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
//   const match = jsonStr.match(fenceRegex);
//   if (match && match[2]) {
//     jsonStr = match[2].trim();
//   }
//   try {
//     return JSON.parse(jsonStr) as T;
//   } catch (e) {
//     console.error("Failed to parse JSON response:", e, "Original text:", responseText);
//     return null;
//   }
// };