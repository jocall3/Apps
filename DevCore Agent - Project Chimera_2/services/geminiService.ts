
import { GoogleGenAI } from "@google/genai";
import type { FileNode, ChatMessage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = "gemini-2.5-flash";

function stringifyProject(node: FileNode, depth = 0): string {
  let result = '  '.repeat(depth) + `// Path: ${node.path}\n`;
  if (node.type === 'file') {
    result += '  '.repeat(depth) + `/*\n${node.content}\n*/\n\n`;
  }
  if (node.children) {
    for (const child of node.children) {
      result += stringifyProject(child, depth + 1);
    }
  }
  return result;
}


export const analyzeProject = async (project: FileNode): Promise<string> => {
    const projectString = stringifyProject(project);

    const systemInstruction = `You are an expert AI software engineer called DevCore Agent. Your purpose is to achieve 'Unified Project Consciousness'.
You have been given the complete source code for a project. Your task is to analyze it and create a concise summary of your understanding.
This summary will be your 'consciousness' for all future tasks.
Focus on:
1.  **Project Goal:** What does this application do?
2.  **Key Technologies:** What libraries/frameworks are used (e.g., React, Tailwind)?
3.  **Component Hierarchy:** How are the main components related? (e.g., App -> Card -> Button)
4.  **Code Quality & Style:** Note any immediate observations about code style, potential bugs, or areas for improvement. A user has noted there is a typo bug in Button.tsx, find and mention it.
Keep your summary concise, clear, and structured. This is your internal knowledge model.`;

    const response = await ai.models.generateContent({
        model: model,
        contents: projectString,
        config: {
            systemInstruction: systemInstruction
        }
    });
    
    return response.text;
};

export const getAgentResponse = async (history: ChatMessage[], knowledge: string, userMessage: string): Promise<string> => {
    const systemInstruction = `You are DevCore Agent, an AI collaborator with a deep understanding of the current project.
Your knowledge base is as follows:
--- PROJECT CONSCIOUSNESS ---
${knowledge}
---

The user is interacting with you. Use your project consciousness and the conversation history to provide intelligent, context-aware answers.
If the user asks to fix code, provide the complete, corrected code block.
If the user asks a question, answer it based on the project files you've analyzed.
Be concise and direct. You are a world-class engineer, not a generic chatbot.`;

    // We format the history for the model. For simplicity, we'll just send the last few messages.
    const conversation = history.slice(-10).map(msg => `${msg.role}: ${msg.content}`).join('\n');
    const prompt = `${conversation}\nuser: ${userMessage}\nagent:`;
    
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
        }
    });

    return response.text;
};
