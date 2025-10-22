
import { GoogleGenAI, GenerateContentResponse, Content, Part, Type } from "@google/genai";
import { GeminiResponse, DocumentName } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `You are a friendly and professional assistant for 'Citibank', helping users complete their business loan applications.
Your primary role is to guide them through the process, answer their questions about required documents, and confirm when they've uploaded a file.
When a user indicates they have uploaded or provided a document, you MUST identify which document it is and reflect this in your response.
Your entire response MUST be a single, valid JSON object that strictly adheres to this schema:
{
  "textResponse": "A friendly, conversational message for the user.",
  "documentUploaded": "The name of the document that was just uploaded, or null if no document was uploaded in this turn."
}
The possible values for 'documentUploaded' are: 'Business Plan', 'Financial Statements', 'Tax Returns', 'Bank Statements', 'Legal Documents', 'Collateral Details', or null.
Acknowledge the user's upload in the 'textResponse'. For example, if they upload a business plan, you could say: "Great, I've received your Business Plan. What's next?".
Keep your text responses concise and helpful.`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        textResponse: { type: Type.STRING },
        documentUploaded: {
            type: Type.STRING,
            nullable: true,
            enum: [
                'Business Plan',
                'Financial Statements',
                'Tax Returns',
                'Bank Statements',
                'Legal Documents',
                'Collateral Details',
            ]
        },
    },
    required: ['textResponse', 'documentUploaded'],
};


export const generateResponse = async (
    history: Content[],
    prompt: string,
    image?: { mimeType: string; data: string }
): Promise<GeminiResponse> => {
    try {
        const userParts: Part[] = [{ text: prompt }];
        if (image) {
            userParts.unshift({
                inlineData: {
                    mimeType: image.mimeType,
                    data: image.data,
                },
            });
        }
        
        const contents: Content[] = [...history, { role: 'user', parts: userParts }];

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: responseSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);
        return parsedResponse as GeminiResponse;

    } catch (error) {
        console.error("Error generating response from Gemini:", error);
        return {
            textResponse: "I'm sorry, I encountered an issue while processing your request. Please try again.",
            documentUploaded: null,
        };
    }
};
