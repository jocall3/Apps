import { GoogleGenAI, Type } from "@google/genai";
import type { Endpoint, EndpointDefinition, SimulationCommand } from "../types";

const API_KEY = process.env.API_KEY;

// Initialize ai lazily to avoid crashing the app if the API key is missing.
let ai: GoogleGenAI | null = null;
// The vite `define` config stringifies the value. An undefined env var becomes the string 'undefined'.
if (API_KEY && API_KEY !== 'undefined') {
    ai = new GoogleGenAI({ apiKey: API_KEY });
}

const checkApi = (): GoogleGenAI => {
    if (!ai) {
        throw new Error("Gemini API key is not configured. Please set the GEMINI_API_KEY environment variable and reload the application.");
    }
    return ai;
}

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
    const localAi = checkApi();
    try {
        const result = await localAi.models.generateContent({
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
    const localAi = checkApi();
    const prompt = `
You are an expert API designer creating a detailed OpenAPI 3.1.0 specification in YAML format.
Your task is to generate the YAML for a single endpoint path.

**API Context:**
- **Overall Goal:** ${apiDescription}
- **Endpoint to Implement:**
  - **Method:** ${endpoint.method}
  - **Path:** ${endpoint.path}
  - **Description:** ${endpoint.description}

**Reference JSON examples for schemas:**
- **Request Body Example:**
\`\`\`json
${endpoint.requestBodyExample || 'N/A'}
\`\`\`
- **Success Response Example (200 OK):**
\`\`\`json
${endpoint.successResponseExample || 'N/A'}
\`\`\`

**YAML GENERATION REQUIREMENTS:**

1.  **Format:**
    - Output MUST be only the YAML for the specified path, indented with 2 spaces.
    - DO NOT include \`openapi\`, \`info\`, \`servers\`, or \`paths:\` root keys. The output must start with the path itself (e.g., \`  /users/{id}:\`).

2.  **Operation Details (MANDATORY):**
    - \`tags\`: Create a single, relevant tag based on the API context (e.g., \`Tasks\`, \`Users\`).
    - \`summary\`: Use the provided endpoint description for the summary.
    - \`operationId\`: Generate a unique, descriptive, camelCase ID (e.g., \`getTaskById\`, \`createNewUser\`).
    - \`description\`: Provide a more detailed description of the endpoint's behavior, benefits, and any important notes.
    - \`parameters\`: If the path contains parameters (e.g., \`{id}\`), define them in a \`parameters\` section. Each parameter must have a \`name\`, \`in\` (e.g., \`path\`), \`required: true\`, a \`description\`, and a \`schema\` with a \`type\` (e.g., \`string\`, \`integer\`).
    - \`requestBody\`: For \`POST\`, \`PUT\`, \`PATCH\`, define a \`requestBody\`. It must have a \`description\`, be \`required\`, and contain a \`content\` section for \`application/json\`. The \`schema\` within should be thoroughly derived from the request body example, inferring data types for each property.
    - \`responses\`:
        - **Success Response (\`200\` or \`201\`):** Must have a \`description\`. The \`content\` for \`application/json\` must include both a \`schema\` (derived from the success example) and an \`example\` (using the provided JSON success example).
        - **Error Responses:** Include definitions for AT LEAST TWO common error scenarios. For example:
            - \`404 Not Found\`: For when a specific resource is not found.
            - \`400 Bad Request\`: For validation errors in the request payload.
            - \`401 Unauthorized\`: If the endpoint could require authentication.
            - Each error response must have a \`description\` and a \`content\` section with a simple error \`schema\` (e.g., \`{ type: 'object', properties: { error: { type: 'string' } } }\`).

Generate the detailed YAML for the endpoint now.
`;

    try {
        const result = await localAi.models.generateContent({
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
    const localAi = checkApi();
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
        const result = await localAi.models.generateContent({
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