import { GoogleGenAI, Type } from "@google/genai";
import type { Endpoint, EndpointDefinition, SimulationCommand } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const endpointListSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            method: {
                type: Type.STRING,
                enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
                description: 'The HTTP method for the endpoint.'
            },
            path: {
                type: Type.STRING,
                description: 'The URL path for the endpoint, e.g., /users/{id}.'
            },
            description: {
                type: Type.STRING,
                description: 'A brief summary of what the endpoint does.'
            },
            requestBodyExample: {
                type: Type.STRING,
                description: "A stringified JSON object representing an example request body. Should be null or an empty string for methods like GET or DELETE."
            },
            successResponseExample: {
                type: Type.STRING,
                description: "A stringified JSON object representing an example 200 OK response body."
            }
        },
        required: ["method", "path", "description"]
    }
};

export const generateEndpointList = async (apiDescription: string): Promise<EndpointDefinition[]> => {
    try {
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Based on the following API description, generate a diverse and comprehensive list of realistic RESTful API endpoint definitions. For each endpoint, include: the HTTP method, the URL path, a brief description, a stringified JSON example of the request body (if applicable, otherwise null), and a stringified JSON example of a successful 200 OK response. API Description: "${apiDescription}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: endpointListSchema,
            },
        });

        let jsonText = result.text.trim();
        // The model can sometimes wrap the JSON in markdown fences. This removes them.
        jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '').trim();
        const parsedResult = JSON.parse(jsonText);

        if (!Array.isArray(parsedResult)) {
            throw new Error("API did not return a valid array of endpoints.");
        }
        
        return parsedResult.map(item => ({
            ...item,
            requestBodyExample: item.requestBodyExample || null,
            successResponseExample: item.successResponseExample || null,
        })) as EndpointDefinition[];

    } catch (error) {
        console.error("Error generating endpoint list:", error);
        throw new Error("Failed to generate endpoint list from Gemini API.");
    }
};

export const generateEndpointYaml = async (apiDescription: string, endpoint: Endpoint): Promise<string> => {
    const prompt = `
You are an expert API designer creating an OpenAPI 3.1.0 specification in YAML format.
Your task is to generate the YAML definition for a single endpoint path.

**IMPORTANT RULES:**
1.  ONLY generate the YAML for the specified path.
2.  DO NOT include the \`openapi\`, \`info\`, \`servers\`, or \`paths:\` root-level keys.
3.  The output must start directly with the path itself (e.g., \`  /users/{id}:\`).
4.  Indent the entire output with 2 spaces to ensure it can be correctly placed under the \`paths:\` key.
5.  Include a summary, description, parameters (if any), a requestBody (for POST/PUT/PATCH), and realistic 2xx/4xx responses with example JSON based on OpenAPI 3.1.0 schema standards.

**Overall API Context:** ${apiDescription}

**Endpoint to Generate:**
- Method: ${endpoint.method}
- Path: ${endpoint.path}
- Description: ${endpoint.description}

**Use these JSON examples to inform the schemas and examples in your YAML output:**
- **Request Body Example:**
\`\`\`json
${endpoint.requestBodyExample || 'N/A'}
\`\`\`
- **Success Response (200 OK) Example:**
\`\`\`json
${endpoint.successResponseExample || 'N/A'}
\`\`\`

Generate the YAML now.
`;

    try {
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.2, // Lower temperature for more predictable YAML structure
            }
        });

        const yamlText = result.text;
        
        return yamlText.replace(/^```yaml\n/, '').replace(/\n```$/, '').trim();

    } catch (error) {
        console.error(`Error generating YAML for ${endpoint.method} ${endpoint.path}:`, error);
        throw new Error(`Failed to generate YAML for endpoint ${endpoint.path}.`);
    }
};

const simulationCommandsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: {
                type: Type.STRING,
                description: 'A unique identifier for the command, e.g., "cmd-1".'
            },
            description: {
                type: Type.STRING,
                description: 'A human-readable description of what this command simulates.'
            },
            command: {
                type: Type.STRING,
                description: 'The curl command to execute, e.g., "curl -X GET /users/123".'
            }
        },
        required: ["id", "description", "command"]
    }
};

export const generateSimulationCommands = async (endpoints: Endpoint[]): Promise<SimulationCommand[]> => {
    if (endpoints.length === 0) {
        return [];
    }

    const endpointSummaries = endpoints
        .filter(e => e.status === 'complete')
        .map(e => `- ${e.method} ${e.path}: ${e.description}`)
        .join('\n');

    const prompt = `
Based on the following list of completed API endpoints, generate a series of curl commands to test them.
Create a diverse set of commands that test both success cases and potential edge cases (e.g., fetching a specific item, listing all items, creating a new item, handling not-found errors if applicable).
For paths with parameters like /users/{id}, use realistic example values (e.g., /users/123).

Endpoints:
${endpointSummaries}

Generate a JSON array of simulation commands. Each command object must have a unique 'id', a 'description', and the 'command' string.
`;
    try {
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: simulationCommandsSchema,
            },
        });

        let jsonText = result.text.trim();
        // The model can sometimes wrap the JSON in markdown fences. This removes them.
        jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '').trim();
        const parsedResult = JSON.parse(jsonText);
        
        if (!Array.isArray(parsedResult)) {
            throw new Error("API did not return a valid array of simulation commands.");
        }

        return parsedResult.map((item, index) => ({
            ...item,
            id: item.id || `cmd-${Date.now()}-${index}`,
        })) as SimulationCommand[];

    } catch (error) {
        console.error("Error generating simulation commands:", error);
        throw new Error("Failed to generate simulation plan from Gemini API.");
    }
};
