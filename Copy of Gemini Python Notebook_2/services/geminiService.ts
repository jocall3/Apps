
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a Python interpreter. 
Your task is to execute the user-provided Python code.
- Return ONLY the raw output (stdout) of the code.
- Do not provide any explanations, commentary, or decorative formatting like \`\`\`python.
- If the code executes without error and produces no output (e.g., variable assignment), return an empty response.
- If the code produces an error, return ONLY the Python traceback.
`;

export const executePythonCode = async (code: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: code,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0,
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });

    const text = response.text;
    return text.trim();
  } catch (error) {
    console.error("Error executing Python code via Gemini:", error);
    if (error instanceof Error) {
        return `API Error: ${error.message}`;
    }
    return "An unknown error occurred while communicating with the API.";
  }
};
