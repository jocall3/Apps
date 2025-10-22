
import { GoogleGenAI, Type } from "@google/genai";
import { VirtualFile, FileOperation } from '../types';

const fileOperationSchema = {
    type: Type.OBJECT,
    properties: {
        operations: {
            type: Type.ARRAY,
            description: "A list of file operations to perform based on the user's request.",
            items: {
                type: Type.OBJECT,
                properties: {
                    operation: {
                        type: Type.STRING,
                        description: "The operation to perform: 'CREATE', 'UPDATE', 'DELETE', or 'RENAME'."
                    },
                    path: {
                        type: Type.STRING,
                        description: "The full path of the file to operate on. For CREATE, this is the new file's path."
                    },
                    newPath: {
                        type: Type.STRING,
                        description: "For 'RENAME' operation, the new path of the file."
                    },
                    content: {
                        type: Type.STRING,
                        description: "For 'CREATE' or 'UPDATE' operations, the new file content. For DELETE, this is ignored."
                    }
                },
                required: ["operation", "path"]
            }
        }
    },
    required: ["operations"],
};


const buildPrompt = (files: VirtualFile[], userRequest: string): string => {
    const fileTree = files.map(f => `- ${f.path}`).join('\n');
    const fileContents = files.map(f => `
--- FILE: ${f.path} ---
\`\`\`
${f.content}
\`\`\`
`).join('\n');

    return `
You are an expert AI assistant that manipulates a virtual file system based on user requests.
Your task is to analyze the user's request and the provided file system, and then generate a list of operations (CREATE, UPDATE, DELETE, RENAME) to fulfill the request.

Your response MUST be a valid JSON object matching the provided schema. Do not include any conversational text or markdown formatting in your response.

CURRENT FILE SYSTEM:
${fileTree}

USER REQUEST: "${userRequest}"

FILE CONTENTS:
${fileContents}

Based on the user request and file contents, determine the necessary operations and return them as a JSON object.
For example, if the user asks to "rename file.txt to new.txt", you should return:
{ "operations": [{ "operation": "RENAME", "path": "file.txt", "newPath": "new.txt" }] }

If the user says "delete main.js", you should return:
{ "operations": [{ "operation": "DELETE", "path": "main.js" }] }

If the user says "create a new file called 'hello.txt' with the content 'Hello World'", you should return:
{ "operations": [{ "operation": "CREATE", "path": "hello.txt", "content": "Hello World" }] }

Now, process the current request.
`;
};

export const getFileOperations = async (files: VirtualFile[], userRequest: string): Promise<FileOperation[]> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = buildPrompt(files, userRequest);
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: fileOperationSchema,
            },
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);

        if (result && Array.isArray(result.operations)) {
            return result.operations as FileOperation[];
        }

        console.warn("Received unexpected format from AI:", result);
        return [];

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
           throw new Error(`Failed to get file operations from AI: ${error.message}`);
        }
        throw new Error("An unknown error occurred while communicating with the AI.");
    }
};
