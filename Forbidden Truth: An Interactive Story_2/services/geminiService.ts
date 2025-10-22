
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { StoryTurn, GeminiStoryResponse } from '../types';
import { 
  IMAGE_GENERATION_PROMPT_PREFIX, 
  IMAGE_GENERATION_PROMPT_SUFFIX,
  GEMINI_TEXT_MODEL,
  GEMINI_IMAGE_MODEL
} from '../constants';

// Ensure API_KEY is handled as per instructions (must be from process.env.API_KEY)
let ai: GoogleGenAI | null = null;
const getAiClient = (): GoogleGenAI => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found. Please ensure the API_KEY environment variable is set.");
  }
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};


const generateStorySegment = async (
  prompt: string,
  _history: StoryTurn[], // history is now incorporated into the prompt by App.tsx
  systemInstruction: string
): Promise<GeminiStoryResponse> => {
  const client = getAiClient();
  try {
    const response: GenerateContentResponse = await client.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.7, // Creative but not too random
        topP: 0.9,
        topK: 40,
      }
    });

    let jsonStr = response.text.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s; // Matches optional language and newlines
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) {
      jsonStr = match[2].trim();
    }
    
    const parsedData = JSON.parse(jsonStr) as GeminiStoryResponse;

    if (!parsedData.storyText || !Array.isArray(parsedData.choices) || parsedData.choices.length === 0) {
      console.error("Invalid JSON structure received:", parsedData);
      throw new Error("Received invalid story data structure from API.");
    }
    return parsedData;

  } catch (error) {
    console.error("Error generating story segment:", error);
    if (error instanceof Error && error.message.includes("API Key not valid")) {
       throw new Error("Invalid API Key. Please check your API_KEY environment variable.");
    }
    throw new Error(`Failed to generate story segment: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const generateImageForStory = async (storyTextSnippet: string): Promise<string> => {
  const client = getAiClient();
  const imagePrompt = `${IMAGE_GENERATION_PROMPT_PREFIX}"${storyTextSnippet}"${IMAGE_GENERATION_PROMPT_SUFFIX}`;
  
  try {
    const response = await client.models.generateImages({
      model: GEMINI_IMAGE_MODEL,
      prompt: imagePrompt,
      config: { numberOfImages: 1, outputMimeType: 'image/jpeg', }, // JPEG is often smaller
    });

    if (response.generatedImages && response.generatedImages.length > 0 && response.generatedImages[0].image.imageBytes) {
      // The imageBytes is already a base64 encoded string as per documentation for outputMimeType
      return response.generatedImages[0].image.imageBytes;
    } else {
      throw new Error("No image generated or image data missing.");
    }
  } catch (error) {
    console.error("Error generating image:", error);
     if (error instanceof Error && error.message.includes("API Key not valid")) {
       throw new Error("Invalid API Key for image generation. Please check your API_KEY environment variable.");
    }
    throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : String(error)}`);
  }
};

export const geminiService = {
  generateStorySegment,
  generateImageForStory,
};
