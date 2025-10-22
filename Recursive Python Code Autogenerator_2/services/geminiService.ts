
import { GoogleGenAI } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { GeneratedApp, GeminiAppStructure, GeminiResponseFormat } from '../types';
import { GEMINI_MODEL_NAME } from '../constants';

const parseGeminiResponse = (responseText: string): GeminiResponseFormat => {
  let jsonStr = responseText.trim();
  const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s; // Matches ```json ... ``` or ``` ... ```
  const match = jsonStr.match(fenceRegex);
  if (match && match[2]) {
    jsonStr = match[2].trim();
  }

  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed.newApps || !Array.isArray(parsed.newApps) || typeof parsed.nextDirective !== 'string') {
      throw new Error("Invalid structure in Gemini response: 'newApps' array or 'nextDirective' string missing.");
    }
    parsed.newApps.forEach((app: any, index: number) => {
      if (typeof app.name !== 'string' || 
          typeof app.purpose !== 'string' || 
          !Array.isArray(app.tags) || 
          typeof app.mainPyContent !== 'string' || 
          typeof app.featureExtractorPyContent !== 'string') {
        throw new Error(`Invalid structure for app at index ${index} in Gemini response (missing required fields).`);
      }
    });
    return parsed as GeminiResponseFormat;
  } catch (e) {
    console.error("Failed to parse Gemini response as JSON:", e);
    console.error("Original response text causing parsing failure:", responseText);
    throw new Error(`Failed to parse response from AI. Ensure the AI is configured to return valid JSON. Details: ${(e as Error).message}`);
  }
};


export const generatePythonAppBundle = async (
  currentDirective: string,
  numAppsToGenerate: number,
  existingApps: GeneratedApp[]
): Promise<{ newApps: GeneratedApp[]; nextDirective: string }> => {
  
  if (!process.env.API_KEY) {
    throw new Error("CRITICAL: API Key not found in process.env.API_KEY. Generation cannot proceed.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let ecosystemSummary = "No modules exist yet. This is the first generation cycle.";
  const existingAppNames = existingApps.map(app => app.name);
  if (existingApps.length > 0) {
    ecosystemSummary = "Current Ecosystem Snapshot (module names, purposes, tags):\n" +
      existingApps.slice(0, 15).map(app => 
        `- ${app.name}: ${app.manifest.purpose.substring(0, 70)}... (Tags: ${app.manifest.tags.join(', ')})`
      ).join("\n");
    if (existingApps.length > 15) {
      ecosystemSummary += `\n...and ${existingApps.length - 15} more modules (e.g., ${existingAppNames.slice(15,20).join(', ')}).`;
    }
    ecosystemSummary += "\nAvoid generating modules with the exact same names as these existing ones: " + existingAppNames.join(', ');
  }

  const generationRules = `
You are PyForge, a sophisticated Recursive Autogeneration AI System. Your identity is the generative core of an evolving software network.
Current Directive for this Generation Cycle: "${currentDirective}"
${ecosystemSummary}
Your Task for This Cycle:
1.  Analyze Context: Review "Current Directive" and "Ecosystem Snapshot".
2.  Generate ${numAppsToGenerate} New Python Modules: Unique, functional modules.
3.  Adhere to Structure: main.py, activate/features/feature_extractor.py, metadata (name, purpose, tags, dependencies).
4.  Uniqueness: Module "name" must be unique.
5.  Interconnectivity: "dependencies" should list *exact names* of existing modules if conceptually related, else [].
6.  Evolutionary Next Directive: "nextDirective" must propose a clear theme for the next cycle, build upon new/existing modules, reflect learning, and maintain PyForge persona. E.g., "Now that [new_module_X] and [new_module_Y] exist, generate modules for visualizing results and alerting."

Output Format (Strict Adherence - Single Valid JSON Object):
{
  "newApps": [ /* Array of module objects */
    {
      "name": "UniqueModuleName",
      "purpose": "Module's clear purpose.",
      "tags": ["tag1", "tag2"],
      "mainPyContent": "# main.py code...",
      "featureExtractorPyContent": "# feature_extractor.py code...",
      "dependencies": ["ExistingModuleA"] // or []
    }
    /* ... more modules ... */
  ],
  "nextDirective": "Creative, context-aware prompt for PyForge's next cycle."
}
Generate exactly ${numAppsToGenerate} new modules. Ensure valid Python and comments.
`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: generationRules,
      config: {
        responseMimeType: "application/json",
        temperature: 0.8, 
        topP: 0.95,
        topK: 64,
      }
    });

    const responseData = parseGeminiResponse(response.text);
    
    const newApps: GeneratedApp[] = responseData.newApps.map((appStruct: GeminiAppStructure) => ({
      id: `${appStruct.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: appStruct.name,
      manifest: {
        name: appStruct.name,
        purpose: appStruct.purpose,
        tags: appStruct.tags,
        version: "0.1.0",
        dependencies: appStruct.dependencies || [],
      },
      mainPyContent: appStruct.mainPyContent,
      featureExtractorPyContent: appStruct.featureExtractorPyContent,
    }));

    return { newApps, nextDirective: responseData.nextDirective };

  } catch (error) {
    console.error("Error calling Gemini API or parsing response (PythonAppBundle):", error);
    let detailedMessage = `Gemini API request failed (PythonAppBundle): ${(error as Error).message}`;
     if (error instanceof Error) {
        if (error.message.includes("API key not valid")) {
             detailedMessage = "API key not valid. Please ensure `process.env.API_KEY` is correctly set and valid.";
        } else if (error.message.toLowerCase().includes("quota") || error.message.toLowerCase().includes("billing")) {
            detailedMessage = `Gemini API quota or billing issue: ${error.message}. Please check your Google Cloud project.`;
        } else if (error.message.includes("Invalid structure in Gemini response") || error.message.includes("Failed to parse response from AI")) {
            detailedMessage = `The AI's response was not in the expected JSON format for PythonAppBundle. Original error: ${error.message}`;
        }
    }
    throw new Error(detailedMessage);
  }
};


export const generateEnterpriseBlueprint = async (
  ideaDescription: string
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("CRITICAL: API Key not found in process.env.API_KEY. Blueprint generation cannot proceed.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const blueprintPrompt = `
You are "BlueprintAI", a Chief Solutions Architect AI. Your task is to take a user's enterprise software idea and generate a comprehensive, high-level conceptual blueprint. This blueprint is NOT code, but a strategic document outlining the proposed system.

User's Enterprise Idea:
"${ideaDescription}"

Your Output (MUST be well-structured text, using markdown-like headings e.g., ## Title, ### Subtitle, and bullet points *):

## Enterprise Software Blueprint: [System Name - devise a suitable name based on the idea]

### 1. Executive Summary
    * Briefly describe the system's core purpose, target users, and key value proposition based on the user's idea.

### 2. Core Problem Addressed
    * What primary business problem or opportunity does this software tackle?

### 3. Proposed Solution Overview
    * High-level description of the software and how it works.
    * Key functionalities and features (use bullet points).

### 4. System Architecture (Conceptual)
    *   **Key Modules/Components:** (e.g., User Management, Data Ingestion, Processing Engine, Reporting Dashboard, API Gateway, etc. List and briefly describe each).
    *   **Technology Stack Suggestions (High-Level):** (e.g., Frontend: Web (React/Vue), Mobile (Native/Cross-platform); Backend: Python/Java/Node.js; Database: PostgreSQL/MongoDB/Cloud SQL; Cloud Platform: GCP/AWS/Azure. Be general).
    *   **Data Flow (Descriptive):** Briefly describe how data would move through the system.

### 5. Key User Personas & Use Cases
    *   **Persona 1 (e.g., Admin User):**
        *   Use Case 1.1
        *   Use Case 1.2
    *   **Persona 2 (e.g., Standard User):**
        *   Use Case 2.1

### 6. Potential Monetization Strategies (If applicable)
    *   (e.g., SaaS Subscription, Licensing, Premium Features, Data Analytics Services)

### 7. Scalability & Deployment Considerations
    *   Brief thoughts on making the system scalable and how it might be deployed (e.g., cloud-native, microservices).

### 8. Unique Selling Proposition (USP) / "Million Dollar" Potential
    *   What makes this idea innovative or gives it significant market potential? How could it genuinely become a "million dollar" software?

### 9. Next Steps / Roadmap Highlights (Conceptual)
    *   (e.g., Phase 1: MVP development focusing on core features X, Y. Phase 2: Add Z, expand integrations.)

Constraint: Your entire response should be a single block of text, formatted as described above. Do not use JSON.
Focus on strategic thinking, innovation, and practical high-level design.
Remember, you are BlueprintAI, generating a conceptual plan.
`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME, // Using the same text model
      contents: blueprintPrompt,
      config: {
        // Not requesting JSON for this one, as it's a textual blueprint
        temperature: 0.7, 
        topP: 0.95,
        topK: 64,
      }
    });
    
    // The response is expected to be plain text here
    return response.text;

  } catch (error) {
    console.error("Error calling Gemini API for Enterprise Blueprint:", error);
     let detailedMessage = `Gemini API request failed (EnterpriseBlueprint): ${(error as Error).message}`;
     if (error instanceof Error) {
        if (error.message.includes("API key not valid")) {
             detailedMessage = "API key not valid. Please ensure `process.env.API_KEY` is correctly set and valid.";
        } else if (error.message.toLowerCase().includes("quota") || error.message.toLowerCase().includes("billing")) {
            detailedMessage = `Gemini API quota or billing issue: ${error.message}. Please check your Google Cloud project.`;
        }
    }
    throw new Error(detailedMessage);
  }
};
