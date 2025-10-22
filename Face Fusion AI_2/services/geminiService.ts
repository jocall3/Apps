
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const dataUrlToPart = (dataUrl: string) => {
    const [header, data] = dataUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
    return { inlineData: { data, mimeType } };
};

export const mergeFaces = async (
  selfieDataUrl: string,
  targetDataUrl: string
): Promise<string | null> => {
  try {
    const selfiePart = dataUrlToPart(selfieDataUrl);
    const targetPart = dataUrlToPart(targetDataUrl);

    const prompt = `
      You are an expert digital artist specializing in photo-realistic face merging.
      Image 1 is the user's selfie. You must preserve the pose, expression, hair, background, and lighting from this image.
      Image 2 is the target face.
      Your task is to generate a new, high-quality photograph by seamlessly blending the key facial features (eyes, nose, mouth structure) from the target face (Image 2) onto the user's selfie (Image 1).
      The result should look like a natural, real photograph of the person from the selfie but with the facial characteristics of the person from the target image. Do not include any text or artifacts. Generate only the final image.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          selfiePart,
          targetPart,
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        const mimeType = part.inlineData.mimeType;
        return `data:${mimeType};base64,${base64ImageBytes}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to merge faces with the AI model.");
  }
};
