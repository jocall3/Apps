import { GoogleGenAI } from "@google/genai";

/**
 * Generates a DOM manipulation script using the Gemini API.
 * @param {string} prompt The user's request.
 * @param {string} domBody The HTML body of the current page for context.
 * @param {string} apiKey The user's Gemini API key.
 * @returns {Promise<string>} A promise that resolves with the generated JavaScript code.
 */
export const generateDomScript = async (prompt, domBody, apiKey) => {
  if (!apiKey) {
    return Promise.reject("Gemini API Key is not configured. Please add it in the extension settings.");
  }
  
  const ai = new GoogleGenAI({ apiKey });
  const model = 'gemini-2.5-flash';
  
  const systemInstruction = `You are an expert web developer specializing in writing concise JavaScript code for DOM manipulation. 
Your task is to write a single, self-executing anonymous function (IIFE) that performs a user-requested action on a webpage.

**RULES:**
1.  **ONLY** output raw JavaScript code.
2.  **DO NOT** wrap the code in markdown backticks (\`\`\`javascript or \`\`\`).
3.  **DO NOT** include any comments or explanations in your output.
4.  The code must not use external libraries like jQuery. Use modern vanilla JavaScript.
5.  The code must be safe to execute on any webpage and should not contain malicious logic.
6.  The code must be a self-contained IIFE: \`(() => { /* your logic here */ })();\`
7.  Manipulate the DOM directly. Do not just return values.`;

  const fullPrompt = `User Request: "${prompt}"

Webpage HTML Body for context:
\`\`\`html
${domBody.substring(0, 4000)}
\`\`\`

Based on the rules, user request, and HTML context, provide the JavaScript IIFE code now.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2,
        maxOutputTokens: 1024,
      }
    });

    let script = response.text.trim();
    
    // Robustly remove markdown fences if they are present
    if (script.startsWith('```javascript')) {
      script = script.substring('```javascript'.length);
    }
    if (script.startsWith('```')) {
      script = script.substring(3);
    }
    if (script.endsWith('```')) {
      script = script.substring(0, script.length - 3);
    }
    
    return script.trim();

  } catch (error) {
    console.error("Error generating script with Gemini:", error);
    throw new Error("Failed to generate script. The API key might be invalid or the service is unavailable.");
  }
};
