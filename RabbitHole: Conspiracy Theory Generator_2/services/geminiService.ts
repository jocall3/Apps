
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Theory, Evidence, EvidenceType, Expert } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateContentWithRetry = async (prompt: string, jsonSchema?: object) => {
    try {
        const config = jsonSchema ? {
            responseMimeType: "application/json",
            responseSchema: jsonSchema,
        } : {};

        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: config,
        });

        return result.text;
    } catch (error) {
        console.error("Error generating content:", error);
        throw new Error("Failed to generate content from AI. The connection might be unstable.");
    }
};

const generateImageWithRetry = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg'
            }
        });
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error("Error generating image:", error);
        // Return a placeholder if generation fails to not break the UI
        return `https://picsum.photos/512/512?random=${Math.random()}`;
    }
};


export const generateConspiracyTheory = async (): Promise<{ theory: Theory; evidence: Evidence[] }> => {
    // 1. The Weaver: Generate the core theory
    const theorySchema = {
        type: Type.OBJECT,
        properties: {
            headline: { type: Type.STRING, description: 'A catchy, intriguing conspiracy theory headline.' },
            summary: { type: Type.STRING, description: 'A one-paragraph summary of the conspiracy.' }
        }
    };
    const rawTheory = await generateContentWithRetry(
        `Generate a unique, multi-layered conspiracy theory. It should connect two or more unrelated topics. Make it sound plausible but fictional.`,
        theorySchema
    );
    const theory: Theory = JSON.parse(rawTheory);

    // 2. The Fabricator: Generate all evidence in parallel
    const [document, expert, audioLog, imageUrl] = await Promise.all([
        // Document Forger
        generateContentWithRetry(`For the theory "${theory.headline}", generate text for a 'leaked' government memo. Use jargon and include [REDACTED] sections. Invent a fictional agency name. Respond in JSON with keys "agency" and "content".`, { type: Type.OBJECT, properties: { agency: { type: Type.STRING }, content: { type: Type.STRING } } }),
        // Persona Engine
        generateContentWithRetry(`For the theory "${theory.headline}", create a fictional expert profile and a compelling quote analyzing it. Use speculative language. Respond in JSON with keys "name", "title", and "quote".`, { type: Type.OBJECT, properties: { name: { type: Type.STRING }, title: { type: Type.STRING }, quote: { type: Type.STRING } } }),
        // Audio Log
        generateContentWithRetry(`Write a short, cryptic transcript for a 'whistleblower testimony' related to "${theory.headline}". Make it paranoid. Respond in JSON with key "transcript".`, { type: Type.OBJECT, properties: { transcript: { type: Type.STRING } } }),
        // Image Synthesizer
        generateImageWithRetry(`Create a "photographic evidence" image for the conspiracy: "${theory.summary}". Style should be grainy, black-and-white, or like found footage.`)
    ]);
    
    const parsedDocument = JSON.parse(document);
    const parsedExpert: Expert = JSON.parse(expert);
    const parsedAudioLog = JSON.parse(audioLog);
    
    const evidence: Evidence[] = [
        {
            type: EvidenceType.DOCUMENT,
            title: 'Leaked Memo',
            agency: parsedDocument.agency,
            content: parsedDocument.content
        },
        {
            type: EvidenceType.IMAGE,
            title: 'Photographic Evidence',
            imageUrl: imageUrl,
            caption: 'A recently surfaced image that raises more questions than answers.'
        },
        {
            type: EvidenceType.EXPERT_ANALYSIS,
            title: 'Expert Analysis',
            expert: parsedExpert
        },
        {
            type: EvidenceType.AUDIO_LOG,
            title: 'Intercepted Transmission',
            transcript: parsedAudioLog.transcript
        }
    ];

    return { theory, evidence };
};


export const redactImage = async (base64Image: string, mimeType: string): Promise<{ imageUrl: string; note: string }> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { inlineData: { data: base64Image, mimeType: mimeType } },
                    { text: "Analyze this image and redact a small, mysterious section by drawing a solid black box over it. Then, provide a cryptic, one-sentence note about the redaction, like 'Temporal anomaly masked.' or 'Subject 7-Gamma detected.'" },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        let newImageUrl = '';
        let note = "Analysis complete. Anomaly redacted.";

        for (const part of response.candidates[0].content.parts) {
            if (part.text) {
                note = part.text;
            } else if (part.inlineData) {
                const base64Bytes = part.inlineData.data;
                newImageUrl = `data:${part.inlineData.mimeType};base64,${base64Bytes}`;
            }
        }
        
        if (!newImageUrl) {
            throw new Error("AI did not return an image. It may be a content policy violation.");
        }

        return { imageUrl: newImageUrl, note };
    } catch (error) {
        console.error("Error redacting image:", error);
        throw new Error("Failed to redact image. The contents may not be supported.");
    }
};
