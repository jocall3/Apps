
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { TEXT_MODEL, IMAGE_MODEL } from '../constants';
import { Conversation, AppIdea } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const conversationSchema = {
    type: Type.OBJECT,
    properties: {
        title: {
            type: Type.STRING,
            description: "A creative and relevant title for the conversation."
        },
        turns: {
            type: Type.ARRAY,
            description: "The sequence of dialogue turns in the conversation.",
            items: {
                type: Type.OBJECT,
                properties: {
                    character: {
                        type: Type.STRING,
                        description: "The name of the character speaking."
                    },
                    dialogue: {
                        type: Type.STRING,
                        description: "The line of dialogue spoken by the character."
                    },
                },
                required: ["character", "dialogue"]
            }
        }
    },
    required: ["title", "turns"]
};

export const generateConversation = async (topic: string, characters: string): Promise<Conversation> => {
    const prompt = `Generate a short, engaging conversation about "${topic}". The characters involved are: ${characters}.`;
    const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: conversationSchema,
        },
    });

    const jsonText = response.text;
    return JSON.parse(jsonText) as Conversation;
};

const appIdeaSchema = {
    type: Type.OBJECT,
    properties: {
        name: {
            type: Type.STRING,
            description: "A catchy and short name for the application."
        },
        description: {
            type: Type.STRING,
            description: "A one-paragraph summary of what the application does."
        },
        features: {
            type: Type.ARRAY,
            description: "A list of 3 to 5 key features of the app.",
            items: {
                type: Type.STRING
            }
        },
        imagePrompt: {
            type: Type.STRING,
            description: "A concise, descriptive prompt for an AI image generator to create a logo or icon for this app. Describe the style and subject matter. E.g., 'A minimalist logo with a stylized brain and circuits, clean lines, blue and purple gradient'."
        }
    },
    required: ["name", "description", "features", "imagePrompt"]
};

export const generateAppIdeaText = async (prompt: string): Promise<AppIdea> => {
    const fullPrompt = `Generate a creative app idea based on the following concept: "${prompt}". Provide a name, description, key features, and a prompt for an image generator to create a logo.`;
    const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: fullPrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: appIdeaSchema,
        },
    });

    const jsonText = response.text;
    return JSON.parse(jsonText) as AppIdea;
};


export const generateAppIdeaImage = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateImages({
        model: IMAGE_MODEL,
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: '1:1',
        },
    });

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
};
