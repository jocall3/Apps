
import { GoogleGenAI, Type } from "@google/genai";
import type { SimulationScenario } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const schema = {
  type: Type.OBJECT,
  properties: {
    appName: { type: Type.STRING, description: 'A plausible and impressive name for the enterprise application. e.g., "QuantumLeap CRM", "AetherFlow Analytics".' },
    appDescription: { type: Type.STRING, description: 'A brief, one-sentence marketing description of what the application does.' },
    terminalCommands: {
      type: Type.ARRAY,
      description: 'A series of 15-20 realistic but fictional terminal commands to build and deploy the app. Include fictional package names and services.',
      items: {
        type: Type.OBJECT,
        properties: {
          command: { type: Type.STRING, description: 'The command line string to display.' },
          delay: { type: Type.INTEGER, description: 'A short delay in milliseconds (between 100-500ms) before the next command.' },
        },
      },
    },
    ui: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: 'The title of the application dashboard.' },
        description: { type: Type.STRING, description: 'A short description of the dashboard.' },
        widgets: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: "Widget type: 'METRIC_CARD', 'DATA_TABLE', 'LINE_CHART', or 'BAR_CHART'." },
              title: { type: Type.STRING, description: 'Title for the widget.' },
              value: { type: Type.STRING, description: 'Value for METRIC_CARD (e.g., "99.87").' },
              unit: { type: Type.STRING, description: 'Unit for METRIC_CARD (e.g., "%", "ms").' },
              headers: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Headers for DATA_TABLE.' },
              rows: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } }, description: 'Rows for DATA_TABLE. Each row is an array of strings.' },
              data: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: 'X-axis label for chart data.' },
                    value: { type: Type.NUMBER, description: 'Y-axis value for chart data.' },
                  },
                },
                description: 'Data for LINE_CHART or BAR_CHART.'
              },
            },
          },
        },
      },
    },
  },
};


export const generateSimulationScenario = async (): Promise<SimulationScenario> => {
  const prompt = `You are an AI that simulates the creation of highly complex, fictional enterprise software. Generate a complete simulation scenario for me. The scenario must be unique, creative, and sound technically impressive. Create a scenario for a commercial app with significant intellectual property value. The app could be for finance, logistics, biotech, or any other advanced industry. Provide all data according to the provided JSON schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });
  
  const text = response.text.trim();
  try {
    const parsedJson = JSON.parse(text);
    // Basic validation to ensure the structure matches SimulationScenario
    if (parsedJson.appName && parsedJson.ui && parsedJson.terminalCommands) {
        return parsedJson as SimulationScenario;
    } else {
        throw new Error("Parsed JSON does not match the expected SimulationScenario structure.");
    }
  } catch (e) {
    console.error("Failed to parse Gemini response:", text);
    throw new Error("Received invalid JSON from the AI orchestrator.");
  }
};
