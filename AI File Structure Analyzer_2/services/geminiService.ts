
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    fileType: { type: Type.STRING, description: "The detected type of the file (e.g., 'JavaScript', 'JSON', 'Python')." },
    story: { type: Type.STRING, description: "A narrative, story-like explanation of the file's purpose, structure, and how its different parts work together." },
    segments: {
      type: Type.ARRAY,
      description: "An array of logical segments found in the file.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "A short, descriptive name for the segment." },
          segmentType: { type: Type.STRING, description: "A category for the segment, e.g., 'Component', 'Hook', 'Function', 'Configuration', 'Import'." },
          summary: { type: Type.STRING, description: "A summary of the segment's purpose." },
          start: { type: Type.INTEGER, description: "The starting character index of the segment." },
          end: { type: Type.INTEGER, description: "The ending character index of the segment." },
        },
        required: ['name', 'segmentType', 'summary', 'start', 'end']
      }
    }
  },
  required: ['fileType', 'story', 'segments']
};


export const analyzeFileContent = async (content: string): Promise<AnalysisResult> => {
  const prompt = `
    You are an expert file analysis AI. Your task is to analyze the following file content and act as a storyteller, explaining its architecture.

    Your response must be in JSON format matching the provided schema.

    First, provide an overall file type.
    
    Next, write a "story" about the file. This should be a narrative that explains what the file does, how the different pieces (imports, components, functions, hooks) collaborate, and what the overall flow is. Make it easy to understand, like you're explaining it to another developer.

    Then, break the file down into logical, self-contained segments. For each segment, provide:
    1.  A short, descriptive name (e.g., "Greeting Component", "Counter State Initialization").
    2.  A 'segmentType' categorizing the block (e.g., "Component", "Hook", "Function", "State", "Import", "Effect").
    3.  A concise summary of its purpose and functionality.
    4.  The exact starting and ending character indices of the segment within the original text. The indices must be precise and must not overlap.

    File Content to Analyze (between the triple backticks):
    \`\`\`
    ${content}
    \`\`\`
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: fileAnalysisSchema,
      },
    });
    
    const text = response.text.trim();
    const parsedJson = JSON.parse(text);
    return parsedJson as AnalysisResult;
    
  } catch (error) {
    console.error("Error analyzing file content:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze file with Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred during analysis.");
  }
};
