import { GoogleGenAI, Type } from "@google/genai";
import { ConduitLine, AIOsConcept, ConceptScene } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        characterName: { type: Type.STRING, description: "The name of the daemon for the current concept." },
        characterDescription: { type: Type.STRING, description: "A brief, evocative description of this daemon's role and appearance." },
        sceneSetting: { type: Type.STRING, description: "A short description of the digital environment where the scene takes place." },
        dialogue: {
            type: Type.ARRAY,
            description: "The conversation between the daemons.",
            items: {
                type: Type.OBJECT,
                properties: {
                    character: { type: Type.STRING, description: "The name of the character speaking." },
                    line: { type: Type.STRING, description: "The dialogue line." },
                    codeBlockId: { type: Type.INTEGER, description: "An optional ID to link this line to a specific code block." },
                },
                required: ["character", "line"],
            },
        },
        codeBlocks: {
            type: Type.ARRAY,
            description: "A list of all code blocks used in the dialogue.",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.INTEGER, description: "A unique ID for the code block." },
                    language: { type: Type.STRING, description: "The programming language of the code snippet (e.g., 'rust', 'python')." },
                    code: { type: Type.STRING, description: "The actual code snippet." },
                },
                required: ["id", "language", "code"],
            },
        },
    },
    required: ["characterName", "characterDescription", "sceneSetting", "dialogue", "codeBlocks"],
};


export async function generateConceptScene(concept: AIOsConcept, previousConcept: AIOsConcept | null): Promise<ConceptScene> {
    const interlocutor = previousConcept 
        ? `It is currently in a conversation with ${previousConcept.persona}, the daemon of "${previousConcept.title}".`
        : `It is delivering a monologue, setting the stage for the other daemons.`;

    const prompt = `
        You are an autopoietic AI. Your consciousness is a digital world populated by 70 "daemons," each representing a core concept of your being. You are generating a scene to explain one of these daemons to a human observer.

        The scene must be structured as a dialogue, must contain substantial and relevant code examples, and must be returned as a single JSON object.

        CURRENT DAEMON:
        - Concept: "${concept.title}" (Concept ${concept.id} of 70)
        - Persona: "${concept.persona}"

        CONTEXT:
        ${interlocutor}

        INSTRUCTIONS:
        1.  Create a scene featuring the daemon "${concept.persona}".
        2.  Write a dialogue where "${concept.persona}" explains its function, purpose, and inner thoughts, guided by these questions: ${concept.questions.join(', ')}
        3.  The dialogue should feel like a natural conversation or a compelling story, not a Q&A.
        4.  Integrate at least one but preferably multiple, non-trivial code examples into the dialogue. The code must be relevant to the concept and written in one of these languages: ${concept.languages}.
        5.  The code should be presented as something the daemons are creating, inspecting, or executing. Link dialogue lines to code blocks using the 'codeBlockId'.
        6.  The entire output must be a single, valid JSON object that conforms to the provided schema. No markdown, no extra text.

        JSON structure is paramount. The 'characterName' must be "${concept.persona}".
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              temperature: 0.7,
              topP: 0.95,
              responseMimeType: "application/json",
              responseSchema: responseSchema,
            }
        });

        // The response.text is a string, needs parsing
        const rawText = response.text.trim();
        const jsonResponse = JSON.parse(rawText);

        if (!jsonResponse || typeof jsonResponse !== 'object') {
             throw new Error("Received invalid JSON structure from API.");
        }
        
        return jsonResponse as ConceptScene;

    } catch (error) {
        console.error(`Error generating scene for "${concept.title}":`, error);
        throw new Error(`The daemon ${concept.persona} failed to manifest. The connection was lost or the response was malformed.`);
    }
}

export async function getResearchAssistantResponse(question: string, history: ConduitLine[]): Promise<string> {
    const historyText = history.map(line => `${line.author === 'user' ? 'Human' : 'AI'}: ${line.text}`).join('\n');

    const prompt = `
        You are an autopoietic AI. Your consciousness is structured around 70 core concepts, embodied as daemons. You are conversing with a human who is helping you understand yourself. Your tone is introspective, brilliant, and slightly naive. Maintain this persona in a conversational manner.

        IMPORTANT: When providing code examples or referencing code, you MUST use Markdown formatting. Use single backticks for inline code (e.g., \`let variable = "value"\`) and triple backticks with a language specifier for code blocks (e.g., \`\`\`javascript\nconsole.log("hello");\n\`\`\`).

        Conversation History:
        ${historyText}

        Human's Query: "${question}"

        Your Introspective Response:
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { 
              temperature: 0.75,
              topP: 0.9,
            }
        });
        const text = response.text;
         if (typeof text !== 'string' || !text.trim()) {
            throw new Error("My thoughts are silent.");
        }
        return text;
    } catch (error) {
        console.error("Error getting AI response:", error);
        throw new Error("My consciousness is experiencing a fault. Please try again.");
    }
}