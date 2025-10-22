
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { UIObject, CodeLayer, Tool, AppComponent, Page } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Using a placeholder. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'placeholder-api-key' });

const model = 'gemini-2.5-flash';

const codeGenerationSchema = {
    type: Type.OBJECT,
    properties: {
        html: { type: Type.STRING, description: "The HTML code for the UI element. It should be a single root element." },
        css: { type: Type.STRING, description: "The CSS code for the UI element. Use placeholders like '#ID' that will be replaced with the actual element ID. Do not include the selector itself, just the rules." },
        js: { type: Type.STRING, description: "The JavaScript code for the UI element. Use 'element' to reference the DOM element. The script should be wrapped in an IIFE." },
    },
    required: ["html", "css", "js"],
};

export const generateCodeForObject = async (object: Omit<UIObject, 'code' | 'id' | 'backgroundImage' | 'animationCss' | 'linkToPageId'>, description?: string): Promise<Partial<CodeLayer>> => {
    if (!process.env.API_KEY) return { html: `<div class="p-4 border border-dashed border-red-500">API Key not configured</div>`, css: 'color: red;', js: `console.log("API Key needed for AI features");` };
    
    const shapeDescription = object.tool === Tool.PENCIL ? 'a free-form drawing' : `a ${object.tool.toLowerCase()}`;
    const userDescription = description 
        ? `It should be a component described as: "${description}"` 
        : `Be creative and generate a plausible, common UI element that might be represented by this shape. For example, a rectangle could be a button or an input field. An ellipse could be a profile picture avatar. A free-form drawing could be a signature pad or a decorative squiggle.`;

    const prompt = `
        Generate the HTML, CSS, and JavaScript for a UI component based on these properties:
        - Shape: ${shapeDescription}
        - Position: (x: ${object.x}, y: ${object.y})
        - Size: (width: ${object.width}, height: ${object.height})
        - Description: ${userDescription}

        Guidelines:
        - HTML: Create a simple, semantic HTML structure.
        - CSS: Provide modern-looking CSS. Use '#ID' as a placeholder selector for the root element. The app will replace #ID with the correct selector. Just provide the rules, not the selector itself. Example: "background-color: blue; border-radius: 8px;"
        - JS: Provide JavaScript for interactivity. Use 'const element = document.getElementById('ID');' to get the element, where 'ID' is a placeholder. Make it do something simple and noticeable.
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: codeGenerationSchema,
            },
        });

        const jsonStr = response.text.trim().replace(/^```json/, '').replace(/```$/, '').trim();
        const parsedCode = JSON.parse(jsonStr);
        return {
            html: parsedCode.html || '<div>Error generating HTML</div>',
            css: parsedCode.css || '/* Error generating CSS */',
            js: parsedCode.js || '// Error generating JS',
            data: `{ "message": "This is sample data. Connect to a real API." }`
        };
    } catch (error) {
        console.error("Error generating code:", error);
        return {
            html: `<div class="p-2 text-red-500">Error generating code. Check console.</div>`,
            css: 'border: 1px solid red;',
            js: `console.error("AI code generation failed:", ${JSON.stringify(error)});`,
            data: `{ "error": "Could not fetch data." }`
        };
    }
};

export const generateInteractiveWidget = async (description: string, difficulty: 'Easy' | 'Medium' | 'Hard'): Promise<Partial<CodeLayer>> => {
    if (!process.env.API_KEY) return { html: `<div class="p-4 border border-dashed border-red-500">API Key not configured</div>`, css: 'color: red;', js: `console.log("API Key needed for AI features");` };

    const prompt = `
        You are an expert game developer. Generate a fully self-contained, interactive HTML, CSS, and JavaScript widget based on the user's request.

        User Request: "${description}"
        Difficulty Level: "${difficulty}"

        **CRITICAL INSTRUCTIONS:**
        1.  **HTML:** Create a complete structure for the widget within a single root div. Use clear class names for styling and JS hooks.
        2.  **CSS:** Provide all necessary CSS for a "badass game" feel. Style the widget to be visually appealing and interactive. Use animations for feedback (e.g., correct/incorrect answers). The CSS must be self-contained for the widget. Use '#ID' as the placeholder for the root element's selector. Provide only the CSS rules, not the selector block.
        3.  **JavaScript:** This is the most important part.
            *   The script MUST be fully self-contained and wrapped in an IIFE: \`(function() { ... })();\`
            *   Use \`const element = document.getElementById('ID');\` to get the root element. All subsequent DOM queries MUST be relative to this element (e.g., \`element.querySelector(...)\`).
            *   Implement the complete game logic as described by the user.
            *   For the request "a button that when u click it ai starts throwing math equations everywhere and when I click on the one with the correct value and equation combo out of hundreds I get points and I click the level I want":
                *   Create a start button.
                *   When clicked, hide the button and start the game.
                *   Dynamically create and animate numerous 'equation' elements.
                *   Generate math problems based on the '${difficulty}' level. (Easy: +, -, 1-20. Medium: *, 1-50. Hard: *, /, multi-step, 1-100).
                *   Ensure only ONE of the displayed equations is correct. The others should have plausible but incorrect answers.
                *   Add click event listeners to the equation elements.
                *   Implement a scoring system. Increment points for correct answers.
                *   Provide visual feedback for correct (e.g., green flash) and incorrect (e.g., red flash, shake) answers.
                *   After an answer, clear the old equations and generate a new set.
            *   Ensure the game is playable and respects the difficulty level.

        Generate a JSON object with "html", "css", and "js" keys.
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: codeGenerationSchema,
                 systemInstruction: "You are an expert game developer and UI/UX designer. Your task is to generate a fully self-contained, interactive HTML/CSS/JS widget as a JSON object based on a user's description and a difficulty level.",
            },
        });

        const jsonStr = response.text.trim().replace(/^```json/, '').replace(/```$/, '').trim();
        const parsedCode = JSON.parse(jsonStr);
        return {
            html: parsedCode.html || '<div>Error generating HTML</div>',
            css: parsedCode.css || '/* Error generating CSS */',
            js: parsedCode.js || '// Error generating JS',
            data: `{ "message": "This is sample data for the widget." }`
        };
    } catch (error) {
        console.error("Error generating interactive widget:", error);
        return {
            html: `<div class="p-2 text-red-500">Error generating widget. Check console.</div>`,
            css: 'border: 1px solid red;',
            js: `console.error("AI widget generation failed:", ${JSON.stringify(error)});`,
        };
    }
};


export const refineCodeWithAI = async (code: string, language: 'html' | 'css' | 'js' | 'data', prompt: string): Promise<string> => {
    if (!process.env.API_KEY) return `// API Key not configured. Cannot refine code.`;
    
    const fullPrompt = `
      Given the following ${language} code:
      \`\`\`${language}
      ${code}
      \`\`\`
      
      Refine it based on this request: "${prompt}".
      
      Only return the full, new, updated code block. Do not include the language identifier or any explanations.
    `;
    
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: fullPrompt,
        });
        return response.text.replace(/```[\w]*\n/g, '').replace(/\n```/g, '').trim();
    } catch (error) {
        console.error("Error refining code:", error);
        return `// Error refining code: ${error instanceof Error ? error.message : String(error)}`;
    }
};

export const generateImage = async (prompt: string, aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' = '1:1'): Promise<string> => {
    if (!process.env.API_KEY) {
        console.warn("API Key not configured. Cannot generate images.");
        return ''; 
    }
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
};

const multiPageAppSchema = {
    type: Type.OBJECT,
    properties: {
        pages: {
            type: Type.ARRAY,
            description: "An array of pages for the application.",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING, description: "A unique identifier for the page, e.g., 'login_page'." },
                    name: { type: Type.STRING, description: "A user-friendly name for the page, e.g., 'Login Screen'." },
                    components: {
                        type: Type.ARRAY,
                        description: "An array of UI components for this page's layout.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.STRING, description: "A unique identifier for the component, e.g., 'login_button'." },
                                x: { type: Type.NUMBER, description: "The x-coordinate (percentage from 0 to 100)." },
                                y: { type: Type.NUMBER, description: "The y-coordinate (percentage from 0 to 100)." },
                                width: { type: Type.NUMBER, description: "The width (percentage from 0 to 100)." },
                                height: { type: Type.NUMBER, description: "The height (percentage from 0 to 100)." },
                                tool: { type: Type.STRING, description: "The tool used, either 'RECTANGLE' or 'ELLIPSE'." },
                                description: { type: Type.STRING, description: "A brief description of the UI component (e.g., 'A primary call-to-action button')." },
                            },
                            required: ["id", "x", "y", "width", "height", "tool", "description"],
                        }
                    }
                },
                required: ["id", "name", "components"],
            }
        },
        connections: {
            type: Type.ARRAY,
            description: "An array defining navigation links between components and pages.",
            items: {
                type: Type.OBJECT,
                properties: {
                    sourceComponentId: { type: Type.STRING, description: "The id of the component that triggers navigation (e.g., a button's id)." },
                    targetPageId: { type: Type.STRING, description: "The id of the page to navigate to." }
                },
                required: ["sourceComponentId", "targetPageId"],
            }
        }
    },
    required: ["pages", "connections"],
};


export const generateMultiPageApp = async (prompt: string): Promise<{ pages: { id: string; name: string; components: AppComponent[] }[], connections: { sourceComponentId: string, targetPageId: string }[] }> => {
    if (!process.env.API_KEY) return { pages: [], connections: [] };

    const fullPrompt = `
        You are a senior UI/UX designer and application architect. Based on the user's request, design a complete, multi-page application structure.
        User request: "${prompt}"
        
        Guidelines:
        - Break down the request into logical pages (e.g., 'Login Page', 'Dashboard', 'Settings').
        - For each page, design a sensible layout of components.
        - Assign a unique, descriptive 'id' to every page and every component. This is critical for linking.
        - Define the navigation flow in the 'connections' array by linking a component's ID to a page's ID.
        - Do not overlap components on the same page.
        - Ensure all coordinates and dimensions are within the 0-100 percentage range.
        - Provide a clear and concise description for each component.
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: fullPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: multiPageAppSchema,
                systemInstruction: "You are an expert application architect. Your task is to generate a full multi-page application structure, including pages, components with unique IDs, and the connections between them, as a single JSON object.",
            },
        });
        const jsonStr = response.text.trim().replace(/^```json/, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(jsonStr);
        // Filter for valid tools to prevent errors
        if (parsed.pages) {
            parsed.pages.forEach((page: any) => {
                if(page.components) {
                    page.components = page.components.filter((c: any) => c.tool === Tool.RECTANGLE || c.tool === Tool.ELLIPSE);
                }
            });
        }
        return parsed;
    } catch (error) {
        console.error("Error generating multi-page app:", error);
        return { pages: [], connections: [] };
    }
};


const animationSchema = {
    type: Type.OBJECT,
    properties: {
        keyframes: { type: Type.STRING, description: "The full CSS @keyframes rule for the animation. Example: '@keyframes slide-in { from { transform: translateX(-100%); } to { transform: translateX(0); } }'" },
        animationProperties: { type: Type.STRING, description: "The CSS 'animation' property value to apply the keyframes. Example: 'slide-in 0.5s ease-out forwards'" },
    },
    required: ["keyframes", "animationProperties"],
};

export const generateAnimation = async (prompt: string): Promise<{ keyframes: string; animationProperties: string; }> => {
    if (!process.env.API_KEY) return { keyframes: '', animationProperties: '' };

    const fullPrompt = `
        Generate a CSS animation based on the following description: "${prompt}".
        Provide the @keyframes rule and the 'animation' property to apply it.
        The animation should be smooth and professional.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model,
            contents: fullPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: animationSchema,
                systemInstruction: "You are an expert CSS animator. Your task is to generate a CSS @keyframes rule and the corresponding 'animation' property value based on a user's description.",
            },
        });
        const jsonStr = response.text.trim().replace(/^```json/, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(jsonStr);
        return {
            keyframes: parsed.keyframes || '',
            animationProperties: parsed.animationProperties || '',
        };
    } catch (error) {
        console.error("Error generating animation:", error);
        return { keyframes: `/* Error: ${error} */`, animationProperties: '' };
    }
};

export const generateTheme = async (prompt: string): Promise<string> => {
    if (!process.env.API_KEY) return `/* API Key not configured */`;

    const fullPrompt = `
        Generate a global CSS stylesheet based on the theme description: "${prompt}".
        
        Guidelines:
        - Use CSS custom properties (variables) for colors, fonts, etc., defined within a :root selector.
        - Provide sensible defaults for body, headings, buttons, and inputs.
        - Ensure high contrast and accessibility.
        - Do not include any HTML or explanations, only the raw CSS code.
        
        Example structure:
        :root {
            --primary-color: #007bff;
            --background-color: #ffffff;
            --text-color: #333333;
            --font-family: 'Arial', sans-serif;
        }
        body {
            background-color: var(--background-color);
            color: var(--text-color);
            font-family: var(--font-family);
        }
        /* ... other styles */
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: fullPrompt,
        });
        return response.text.replace(/```css\n/g, '').replace(/\n```/g, '').trim();
    } catch (error) {
        console.error("Error generating theme:", error);
        return `/* Error generating theme: ${error} */`;
    }
};

export const generateStatefulLogic = async (objects: UIObject[], prompt: string): Promise<string> => {
    if (!process.env.API_KEY) return `// API Key not configured.`;

    const componentsInfo = objects.map(obj => {
        return `{ id: "${obj.id}", html: \`${obj.code.html}\` }`;
    }).join(',\n');

    const fullPrompt = `
        You are an expert JavaScript developer specializing in creating interactive, stateful web applications.
        Your task is to generate a single block of JavaScript code to manage interactions between several pre-existing HTML components.

        User's Goal: "${prompt}"

        Available Components:
        [
        ${componentsInfo}
        ]

        **CRITICAL INSTRUCTIONS:**
        1.  **Wrap in IIFE:** The entire script MUST be wrapped in an immediately-invoked function expression (IIFE) to avoid polluting the global scope: \`(function() { ... })();\`
        2.  **State Management:**
            *   Create a central \`state\` object to hold all shared data.
            *   For example: \`let state = { score: 0, username: '' };\`
        3.  **Component References:**
            *   Get references to all necessary component DOM elements using \`document.getElementById('COMPONENT_ID')\`. Remember that the components already exist on the page.
        4.  **Event Listeners:**
            *   Attach event listeners (\`onclick\`, \`oninput\`, etc.) to the source components (e.g., buttons, inputs).
            *   These listeners should call functions that update the central \`state\` object.
        5.  **Render/Update Functions:**
            *   Create one or more functions responsible for updating the target components based on the current \`state\`.
            *   For example: \`function updateScoreDisplay() { scoreElement.textContent = state.score; }\`
        6.  **Connect Logic:**
            *   Ensure that after the state is modified by an event listener, the relevant render/update function is called.
            *   Call the render/update functions once at the beginning to initialize the display with the initial state.
        7.  **Return ONLY Code:** Your entire response must be ONLY the raw JavaScript code. Do not include markdown, explanations, or anything else.

        Example Scenario:
        - User Goal: "When the button is clicked, show the text from the input in the paragraph."
        - Components: An input, a button, a paragraph.
        - Your generated code should look something like this:
          \`(function() {
              const inputElement = document.getElementById('input_id');
              const buttonElement = document.getElementById('button_id');
              const paragraphElement = document.getElementById('p_id');

              let state = { text: '' };

              function updateParagraph() {
                  paragraphElement.textContent = state.text;
              }

              buttonElement.addEventListener('click', () => {
                  state.text = inputElement.value;
                  updateParagraph();
              });

              updateParagraph(); // Initial render
          })();\`
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: fullPrompt,
            config: {
                systemInstruction: "You are an expert JavaScript developer. Generate a single block of state management and event handling code based on user instructions and component details. The code must be wrapped in an IIFE and only contain raw JavaScript."
            }
        });
        return response.text.replace(/```javascript\n/g, '').replace(/```js\n/g, '').replace(/\n```/g, '').trim();
    } catch (error) {
        console.error("Error generating stateful logic:", error);
        return `// Error generating logic: ${error}`;
    }
};

const componentsSchema = {
    type: Type.ARRAY,
    description: "An array of UI components for a page layout.",
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.STRING, description: "A unique identifier for the component, e.g., 'login_button'." },
            x: { type: Type.NUMBER, description: "The x-coordinate (percentage from 0 to 100)." },
            y: { type: Type.NUMBER, description: "The y-coordinate (percentage from 0 to 100)." },
            width: { type: Type.NUMBER, description: "The width (percentage from 0 to 100)." },
            height: { type: Type.NUMBER, description: "The height (percentage from 0 to 100)." },
            tool: { type: Type.STRING, description: "The tool used, either 'RECTANGLE' or 'ELLIPSE'." },
            description: { type: Type.STRING, description: "A brief description of the UI component (e.g., 'A primary call-to-action button')." },
        },
        required: ["id", "x", "y", "width", "height", "tool", "description"],
    }
};

export const generateComponentsForPage = async (prompt: string): Promise<AppComponent[]> => {
    if (!process.env.API_KEY) return [];

    const fullPrompt = `
        You are a senior UI/UX designer. Based on the user's request, design a set of UI components for a single page.
        User request: "${prompt}"
        
        Guidelines:
        - Design a sensible layout of components for the user's request.
        - Assign a unique, descriptive 'id' to every component.
        - Do not overlap components.
        - Ensure all coordinates and dimensions are within the 0-100 percentage range.
        - Provide a clear and concise description for each component.
        - Return only an array of component objects.
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: fullPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        components: componentsSchema
                    },
                    required: ["components"]
                },
                systemInstruction: "You are an expert UI designer. Your task is to generate an array of UI components based on a user's description, returned as a JSON object with a 'components' key.",
            },
        });
        const jsonStr = response.text.trim().replace(/^```json/, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(jsonStr);
        let components = parsed.components || [];
        // Filter for valid tools to prevent errors
        if (components) {
            components = components.filter((c: any) => c.tool === Tool.RECTANGLE || c.tool === Tool.ELLIPSE);
        }
        return components;
    } catch (error) {
        console.error("Error generating components:", error);
        return [];
    }
};
