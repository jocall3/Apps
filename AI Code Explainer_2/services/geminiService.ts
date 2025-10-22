
import { GoogleGenAI, Type } from "@google/genai";
import type { FileAnalysis, LineExplanation } from './types';

// Ensure the API key is available. In a real app, this would be handled more securely.
if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = "gemini-2.5-flash";

const getLanguageFromFileName = (filename: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase() || 'text';
    const langMap: { [key: string]: string } = {
        js: 'javascript',
        ts: 'typescript',
        py: 'python',
        java: 'java',
        c: 'c',
        cpp: 'cpp',
        cs: 'csharp',
        go: 'go',
        rb: 'ruby',
        php: 'php',
        html: 'html',
        css: 'css',
        sql: 'sql',
        md: 'markdown',
    };
    return langMap[extension] || extension;
};

export async function generateFileSummary(code: string, filename: string): Promise<FileAnalysis> {
    const language = getLanguageFromFileName(filename);
    const schema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING, description: "A high-level summary of the file's purpose and functionality." },
            language: { type: Type.STRING, description: `The detected programming language. Should be '${language}'.` },
            dependencies: {
                type: Type.ARRAY,
                description: "List of external libraries, modules, or files this code imports or depends on.",
                items: { type: Type.STRING }
            },
            functions: {
                type: Type.ARRAY,
                description: "List of functions defined in the file.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        parameters: { type: Type.ARRAY, items: { type: Type.STRING } },
                        description: { type: Type.STRING, description: "A detailed explanation of what the function does." }
                    },
                    required: ['name', 'parameters', 'description']
                }
            },
            classes: {
                type: Type.ARRAY,
                description: "List of classes defined in the file.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        methods: { type: Type.ARRAY, items: { type: Type.STRING } },
                        properties: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['name']
                }
            }
        },
        required: ['summary', 'language', 'dependencies', 'functions', 'classes']
    };

    const prompt = `Analyze the following ${language} code from the file named '${filename}'. Provide a comprehensive analysis based on the provided JSON schema. Identify the file's main purpose, its dependencies, and detail all functions and classes.

Code:
\`\`\`${language}
${code}
\`\`\``;

    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
        },
    });

    try {
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as FileAnalysis;
    } catch (e) {
        console.error("Failed to parse summary JSON:", response.text);
        throw new Error("Received invalid JSON format from API for file summary.");
    }
}

export async function explainCodeByLine(code: string, filename: string): Promise<LineExplanation[]> {
    const language = getLanguageFromFileName(filename);
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                line: { type: Type.INTEGER, description: "The 1-based line number." },
                code: { type: Type.STRING, description: "The exact code content on that line." },
                explanation: { type: Type.STRING, description: "A concise, developer-focused explanation of what the code on this line does." }
            },
            required: ['line', 'code', 'explanation']
        }
    };
    
    const prompt = `Analyze the following ${language} code from the file '${filename}' line by line. Provide a concise explanation for each line, assuming the audience is a software developer. Return the result as a JSON array where each object contains the line number (1-based), the original code on that line, and your explanation. Ensure every line of code is included in the output array.

Code:
\`\`\`${language}
${code}
\`\`\``;

     const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
        },
    });

    try {
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as LineExplanation[];
    } catch (e) {
        console.error("Failed to parse line explanations JSON:", response.text);
        throw new Error("Received invalid JSON format from API for line explanations.");
    }
}
