/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

declare const chrome: any;

import { render } from 'preact';
import { useState, useCallback, useEffect } from 'preact/hooks';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Define the structure of our character data
interface Character {
  name: string;
  callsign: string;
  background: string;
  description: string;
  cybernetics: string[];
  skills: string[];
}

const App = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [character, setCharacter] = useState<Character | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    // Wait for the chrome storage API to be available.
    if (!chrome.storage || !chrome.storage.sync) {
      setError("Error: Chrome Storage API not available. Ensure the extension is loaded correctly and has been reloaded if permissions changed.");
      setApiKey(''); // Treat as not set
      return;
    }

    // Check for API key in Chrome's storage. `null` means loading, `''` means not set.
    chrome.storage.sync.get(['geminiApiKey'], (result: { [key: string]: string }) => {
      setApiKey(result.geminiApiKey || '');
    });
  }, []);

  const openOptionsPage = () => {
    chrome.runtime.openOptionsPage();
  };

  const generateAsset = useCallback(async () => {
    if (!apiKey) {
      setError("API Key is not set. Please set it in the options page.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCharacter(null);
    setImageUrl(null);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      const characterPrompt = `
        You are a creative writer for a gritty, noir cyberpunk RPG. Generate a single, unique character concept.
        Provide the output in a JSON object with the following keys:
        - "name": string (a plausible-sounding name)
        - "callsign": string (their street name/alias)
        - "background": string (a 2-3 sentence backstory)
        - "description": string (a detailed physical description suitable for an image generation prompt, include clothing, hair, and notable features)
        - "cybernetics": array of strings (list of their cybernetic implants)
        - "skills": array of strings (list of their key skills, e.g., "Netrunning", "Marksmanship", "Stealth")
      `;

      const textResponse: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-04-17',
        contents: characterPrompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      let jsonStr = textResponse.text.trim();
      const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
      const match = jsonStr.match(fenceRegex);
      if (match && match[2]) {
        jsonStr = match[2].trim();
      }
      
      const parsedCharacter: Character = JSON.parse(jsonStr);
      setCharacter(parsedCharacter);

      const imagePrompt = `
        Photorealistic portrait of a cyberpunk character: ${parsedCharacter.description}.
        Gritty, atmospheric, neon-lit alley background, cinematic lighting, high detail.
      `;

      const imageResponse = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: imagePrompt,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
      });

      const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
      const dataUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
      setImageUrl(dataUrl);

    } catch (e: any) {
      console.error(e);
      setError(`An error occurred: ${e.message || 'Please try again.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [apiKey]);

  // Render a loading state until the key is checked
  if (apiKey === null) {
      return null; // Or a loading spinner
  }

  // Render a prompt to set the API key if it's missing
  if (!apiKey && !error) {
    return (
        <div className="api-key-prompt">
            <h1>Welcome!</h1>
            <p>To generate assets, please set your Google Gemini API key in the extension's options.</p>
            <button className="main-button" onClick={openOptionsPage}>
                Open Options
            </button>
        </div>
    );
  }

  return (
    <>
      <header>
        <h1>Cyberpunk Asset Generator</h1>
        <p>Your one-click character concept creator for the neon-drenched streets.</p>
      </header>

      <button
        className="main-button"
        onClick={generateAsset}
        disabled={isLoading || !apiKey}
        aria-busy={isLoading}
      >
        {isLoading ? 'TRANSMITTING...' : 'GENERATE ASSET'}
      </button>

      {error && <div className="error-message" role="alert">{error}</div>}

      {character && imageUrl && (
        <main className="results-container">
          <div className="image-container">
            <img src={imageUrl} alt={`Portrait of ${character.callsign}`} />
          </div>
          <section className="character-sheet">
            <div className="character-card">
              <h2>{character.name} <span className="callsign">A.K.A. "{character.callsign}"</span></h2>
              <p>{character.background}</p>
            </div>

            <div className="character-card">
              <h3>Cybernetics</h3>
              <ul>
                {character.cybernetics.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>

            <div className="character-card">
              <h3>Skills</h3>
              <ul>
                {character.skills.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </section>
        </main>
      )}
    </>
  );
};

render(<App />, document.getElementById('root') as HTMLElement);