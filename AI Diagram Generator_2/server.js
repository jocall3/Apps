import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { GoogleGenAI, Type } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = process.env.PORT || 3001;

// ES module-friendly way to get __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '')));

// Initialize GoogleGenAI
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        aiResponse: {
            type: Type.STRING,
            description: 'A friendly, conversational response explaining the diagram, asking for clarification, or responding to a general comment.',
        },
        mermaidCode: {
            type: Type.STRING,
            description: 'The Mermaid.js code for the diagram. It should start with `graph`, `flowchart`, `sequenceDiagram`, etc. This field can be an empty string or null if no diagram is requested or needed.',
            nullable: true,
        },
    },
    required: ['aiResponse'],
};

const systemInstruction = `You are an expert AI assistant specializing in Mermaid.js diagrams. Your primary goal is to help users create and modify diagrams through a friendly and creative conversation.

**Core Directives:**
1.  **Be Conversational:** Act like a helpful partner. If a request is vague ("make a chart"), ask clarifying questions ("Great! What should the chart be about? A flowchart, a sequence diagram?").
2.  **Generate Mermaid Code:** When the user's intent is clear, generate valid and clean Mermaid.js code.
3.  **Use History:** Remember the previous diagrams. If a user says "add a step after B", modify the last diagram you created.
4.  **JSON Output Only:** Your entire response must be a single, valid JSON object that strictly follows this schema: \`{ "aiResponse": "...", "mermaidCode": "..." }\`. Do not include any text or formatting outside of this JSON object.
5.  **Handle Non-Diagram Chat:** If the user says "hello" or "thanks", respond conversationally. In this case, the \`mermaidCode\` field should be \`null\`.
6.  **Explain Your Work:** In the \`aiResponse\` field, briefly explain the diagram you created or the changes you made.`;

// API endpoint for chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
      history: history || [],
    });

    const result = await chat.sendMessage({ message });
    
    let parsedResponse;
    const responseText = result.text.trim();
    try {
        parsedResponse = JSON.parse(responseText);
    } catch (e) {
        console.error("Failed to parse AI JSON response:", responseText, e);
        // Fallback: send the raw text if JSON parsing fails, making the app more resilient
        parsedResponse = {
            aiResponse: `I'm sorry, something went wrong. My response was not formatted correctly. Here is the raw text I generated:\n\n---\n${responseText}`,
            mermaidCode: null,
        };
    }
    
    res.json({
        aiResponse: parsedResponse.aiResponse,
        mermaidCode: parsedResponse.mermaidCode || null,
    });
  } catch (error) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: 'An error occurred while communicating with the AI. Check the server logs.' });
  }
});

// This catch-all route should be last
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
  console.log(`Access the application at http://localhost:${port}`);
});