
import { GoogleGenAI, Type } from "@google/genai";

// Ensure the API key is available in the environment variables
if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const callGenerativeModel = async (prompt: string, responseSchema: any) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
        return { error: "Failed to generate data from AI", details: errorMessage };
    }
};

export const generateEmployees = () => {
  const prompt = "Generate a JSON array of 8 fictional employees for a tech company called 'SynthCorp'. Each employee must have an id (integer), name, position, and department (e.g., Engineering, Marketing, HR).";
  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.INTEGER },
        name: { type: Type.STRING },
        position: { type: Type.STRING },
        department: { type: Type.STRING },
      },
      required: ["id", "name", "position", "department"],
    },
  };
  return callGenerativeModel(prompt, schema);
};

export const generateOrgChart = () => {
    const prompt = `
    Generate a JSON object representing a hierarchical organization chart for a company.
    It should have a root 'ceo' property. The CEO object and each employee object under 'directReports' should have 'name', 'position', and their own 'directReports' array (which can be empty).
    Create a structure at least 3 levels deep.
  `;
  
    // The Gemini API's responseSchema does not support deep nesting or recursion.
    // We define a simpler schema for the top-level structure and rely on the
    // detailed prompt to guide the model in generating the full nested hierarchy.
    // The schema only validates the CEO and their immediate reports' basic fields.
    const schema = {
      type: Type.OBJECT,
      properties: {
        ceo: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            position: { type: Type.STRING },
            directReports: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  position: { type: Type.STRING },
                },
                // We omit 'directReports' from the schema here to avoid deep nesting issues.
                // The model will still add it based on the prompt.
                required: ['name', 'position'],
              },
            },
          },
          required: ['name', 'position', 'directReports'],
        },
      },
      required: ['ceo'],
    };

    return callGenerativeModel(prompt, schema);
};

export const generateProducts = () => {
  const prompt = "Generate a JSON array of 6 fictional tech products for a company. Each product must have a productId (string), productName, description, and price (number).";
  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        productId: { type: Type.STRING },
        productName: { type: Type.STRING },
        description: { type: Type.STRING },
        price: { type: Type.NUMBER },
      },
      required: ["productId", "productName", "description", "price"],
    },
  };
  return callGenerativeModel(prompt, schema);
};

export const generateNewProductIdea = () => {
  const prompt = "Generate a single JSON object for a new, innovative tech product idea. The object should have fields for 'productName', 'concept' (a detailed description), 'targetAudience', and a 'marketingSlogan'.";
  const schema = {
    type: Type.OBJECT,
    properties: {
      productName: { type: Type.STRING },
      concept: { type: Type.STRING },
      targetAudience: { type: Type.STRING },
      marketingSlogan: { type: Type.STRING },
    },
    required: ["productName", "concept", "targetAudience", "marketingSlogan"],
  };
  return callGenerativeModel(prompt, schema);
};

export const generateQuarterlyReport = () => {
  const prompt = `
    Generate a single JSON object summarizing a quarterly sales report.
    The object must include:
    - 'quarter' (e.g., "Q3 2024")
    - 'totalRevenue' (number)
    - 'topSellingProducts' (an array of objects, each with 'productName' and 'unitsSold')
    - 'regionalPerformance' (an array of objects, each with 'region' and 'revenue')
  `;
  const schema = {
    type: Type.OBJECT,
    properties: {
      quarter: { type: Type.STRING },
      totalRevenue: { type: Type.NUMBER },
      topSellingProducts: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            productName: { type: Type.STRING },
            unitsSold: { type: Type.INTEGER },
          },
          required: ["productName", "unitsSold"],
        },
      },
      regionalPerformance: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            region: { type: Type.STRING },
            revenue: { type: Type.NUMBER },
          },
          required: ["region", "revenue"],
        },
      },
    },
    required: ["quarter", "totalRevenue", "topSellingProducts", "regionalPerformance"],
  };
  return callGenerativeModel(prompt, schema);
};
