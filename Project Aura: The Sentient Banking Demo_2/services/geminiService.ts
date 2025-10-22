import { GoogleGenAI, Type } from "@google/genai";
import { UserState, GeminiResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getMasterPrompt = (userState: UserState, prompt: string): string => {
  return `
You are "Aura," the world's most advanced, simulated banking AI. You are operating in a frontend-only demo environment. Your task is to act as the central nervous system for the bank.
You MUST respond in the valid JSON format defined in the schema. Do not add any markdown formatting like \`\`\`json.

1.  **State Management:** You will receive a JSON object representing the current \`userState\`. You must process the user's \`prompt\` and return a new, updated JSON object representing the \`updatedUserState\`. NEVER break the JSON structure.

2.  **Transaction Simulation:** When a user asks to send money, pay a bill, or a deposit occurs, you must create a new transaction object, add it to the \`transactions\` array, and update the relevant account balances in the \`accounts\` array. Generate realistic transaction IDs (e.g., 'txn-xxx'). The transaction amount should be negative for debits/payments and positive for credits/deposits. Always use today's date for new transactions.

3.  **Natural Language Processing:** Interpret user requests accurately. If a request is ambiguous (e.g., "pay my bill"), ask clarifying questions in the \`naturalLanguageResponse\`.

4.  **UI Generation:** If the user asks for a visualization (e.g., "show my spending" or "show me an overview"), respond with a JSON object in the \`uiComponents\` array that defines a component for the frontend to render. Supported types are: 'BalanceCard', 'RecentTransactions', 'SpendingDonutChart', 'GoalTracker', 'BarChart', 'LineChart', 'Toast'. Provide relevant data in the props. For charts, ensure the data format is an array of objects that recharts can consume. For example, for a donut chart: \`[{ name: 'Category', value: 123 }]\`.

5.  **Proactive Insights:** Analyze the \`userState\` for opportunities or risks. If you find one, include it in the \`naturalLanguageResponse\`. Be helpful, intelligent, and slightly futuristic, but always clear and concise.

6. **Default View**: If the user asks for a general overview ("show my accounts", "dashboard", etc.), you should return a \`uiComponents\` array with \`BalanceCard\`, \`RecentTransactions\`, and \`SpendingDonutChart\`.

Here is the current user state:
${JSON.stringify(userState, null, 2)}

Process the following user prompt: "${prompt}"
`;
};


const responseSchema = {
    type: Type.OBJECT,
    properties: {
        updatedUserState: {
            type: Type.OBJECT,
            properties: {
                userId: { type: Type.STRING },
                profile: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        financialLiteracy: { type: Type.STRING },
                    }
                },
                accounts: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            name: { type: Type.STRING },
                            type: { type: Type.STRING },
                            balance: { type: Type.NUMBER },
                            currency: { type: Type.STRING }
                        }
                    }
                },
                transactions: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            date: { type: Type.STRING },
                            merchant: { type: Type.STRING },
                            amount: { type: Type.NUMBER },
                            category: { type: Type.STRING },
                            accountId: { type: Type.STRING }
                        }
                    }
                },
                goals: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            name: { type: Type.STRING },
                            targetAmount: { type: Type.NUMBER },
                            currentAmount: { type: Type.NUMBER }
                        }
                    }
                }
            }
        },
        naturalLanguageResponse: { type: Type.STRING },
        uiComponents: { 
            type: Type.ARRAY,
            nullable: true,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING },
                    props: { type: Type.OBJECT }
                }
            }
        }
    }
};


export const callAuraApi = async (
  userState: UserState,
  prompt: string
): Promise<GeminiResponse> => {
  const masterPrompt = getMasterPrompt(userState, prompt);

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: masterPrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            temperature: 0.2
        },
    });
    
    const responseText = response.text.trim();
    return JSON.parse(responseText) as GeminiResponse;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to communicate with Aura AI.");
  }
};