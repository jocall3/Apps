/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {GoogleGenAI} from '@google/genai';
import {marked} from 'marked';

const GEMINI_API_KEY = process.env.API_KEY; // Ensure this is set in your environment

// Let's Dan Brown-ify this title!
const BOOK_TITLE = 'The Alchemist\'s Cipher: Codex of the Quantum Dreamers';
const CHAPTERS = 15; // Dan Brown chapters are often shorter and more numerous, but let's keep it manageable for generation.

const ai = new GoogleGenAI({apiKey: GEMINI_API_KEY});

function downloadHTML(filename, content) {
  const blob = new Blob([content], {type: 'text/html'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

async function generateImage(imagePrompt: string, altText: string): Promise<string> {
  if (!imagePrompt) {
    debug('ℹ️ No prompt provided for image generation.');
    return '';
  }
  debug(`🎨 Generating image for: "${altText}" with prompt: "${imagePrompt.substring(0, 100)}..."`);
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: imagePrompt,
      config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
    });

    if (response.generatedImages && response.generatedImages.length > 0 && response.generatedImages[0].image?.imageBytes) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
      debug(`🖼️ Image generated successfully for: "${altText}"`);
      return `<img src="${imageUrl}" alt="${altText}" style="max-width:100%; margin:2rem auto; display:block; border: 1px solid #555; border-radius: 4px; box-shadow: 0 0 10px rgba(0,255,195,0.2);">`;
    } else {
      debug(`⚠️ Image generation for "${altText}" did not return image data. Response: ${JSON.stringify(response)}`);
      return `<p style="text-align:center; color: #ffc107;"><em>Image generation failed for: ${altText}. No image data returned.</em></p>`;
    }
  } catch (error) {
    console.error(`Error generating image for "${altText}":`, error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    debug(`❌ Error generating image for "${altText}": ${errorMessage}`);
    return `<p style="text-align:center; color: #dc3545;"><em>Error generating image for "${altText}". ${errorMessage}. Details in console.</em></p>`;
  }
}


async function generateChapterContent(title: string, fullPromptWithImageDescInstruction: string, context: string = ''): Promise<string> {
  debug(`🔄 Generating text for: ${title}... Context length: ${context.length}`);
  let accumulatedText = '';
  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash-preview-04-17',
      contents: [{ role: "user", parts: [{ text: (context ? context + '\n\n' : '') + fullPromptWithImageDescInstruction }] }],
      config: {
        // temperature: 0.7,
        // topK: 40,
        // topP: 0.95,
      },
    });

    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        accumulatedText += text;
      }
    }
    debug(`📝 Text generation complete for: ${title}. Length: ${accumulatedText.length}`);

    const imagePromptRegex = /\[IMAGE_PROMPT:\s*([\s\S]*?)\s*\]/im;
    const match = accumulatedText.match(imagePromptRegex);
    let imageHtml = '';
    let mainTextContent = accumulatedText;

    if (match && match[1]) {
      const extractedImagePrompt = match[1].trim();
      if (extractedImagePrompt) {
        debug(`📸 Image prompt extracted for "${title}": "${extractedImagePrompt.substring(0,100)}..."`);
        imageHtml = await generateImage(extractedImagePrompt, `Symbolic image for ${title}`);
      } else {
        debug(`🤔 Image prompt marker found for "${title}", but the description was empty.`);
      }
      mainTextContent = accumulatedText.replace(imagePromptRegex, '').trim();
    } else {
      debug(`🤔 No image prompt marker [IMAGE_PROMPT: ...] found in the text for "${title}".`);
    }

    const parsedTextHtml = mainTextContent ? await marked.parse(mainTextContent) : "";
    const finalHtml = `<section><h2>${title}</h2>${parsedTextHtml}${imageHtml}</section>`;
    debug(`✅ Generated content (text & image if any) for: ${title}`);
    return finalHtml;

  } catch (error) {
    console.error(`Error generating content for ${title}:`, error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    debug(`❌ Error generating content for ${title}: ${errorMessage}. Check console for details.`);
    return `<section><h2>${title}</h2><p style="color: #dc3545;">Error generating content for this section: ${errorMessage}. Please check console.</p></section>`;
  }
}

async function generateBook() {
  if (!GEMINI_API_KEY) {
    debug("🔴 FATAL ERROR: API_KEY is not set. Please set the environment variable.");
    alert("API_KEY is not set. Cannot generate book. Check the console for instructions.");
    return;
  }

  const allSections = [];
  let chapterSummariesForContext = [];

  // Cover Image Prompt
  const coverImagePromptInstruction = `Your primary task is to craft a compelling, detailed description for a book cover image. This description will be fed directly to an advanced AI image generation model. The book is titled "${BOOK_TITLE}" and is a thriller in the style of Dan Brown.

The cover must evoke mystery, ancient secrets, and cutting-edge technology.

**Visual Elements to Describe:**
1.  **Central Focus:** An intricate, ancient-looking circular cipher or astrolabe. It should appear metallic, perhaps with glowing glyphs or patterns.
2.  **Background:** Silhouettes of famous world landmarks (e.g., Pyramids of Giza, Eiffel Tower, a subtle hint of a structure like CERN) that seem to be dissolving or glitching into dream-like, abstract fractal patterns. This should create a sense of reality unraveling.
3.  **Atmosphere:** A shadowy, enigmatic figure, possibly robed, observing the scene from a distance, adding to the conspiratorial feel.
4.  **Overall Mood:** The image should be dark, atmospheric, and cinematic, with a sophisticated blend of ancient mystery and futuristic technology. Consider lighting that highlights the central cipher and casts long shadows.
5.  **Color Palette:** Think deep blues, muted golds, metallic grays, with highlights of electric cyan or amber for the glowing elements.

**Important Formatting Instructions:**
Enclose your final, complete image description within the specific marker: [IMAGE_PROMPT: your detailed description here].
The title "${BOOK_TITLE}" and the tagline "Reality is a dream. They have the key to wake us all." will be overlaid on the image later using design software, so **do not include them as text elements within your image description.** Your description should focus purely on the visual elements that the AI image generator needs to create.

Example of how to structure the description:
[IMAGE_PROMPT: Photorealistic digital painting for a thriller book cover. A highly detailed, tarnished silver astrolabe with glowing turquoise Mayan glyphs hovers centrally. In the background, the silhouette of the Roman Colosseum and Big Ben partially dematerialize into swirling dark blue and purple fractal noise. A lone, robed figure stands on a precipice in the foreground, back to the viewer, looking at the astrolabe. Dramatic chiaroscuro lighting, with key lights on the astrolabe.]

Now, generate the description for "${BOOK_TITLE}".`;

  const coverHtml = await generateChapterContent(
    `📘 Book Cover Image for: ${BOOK_TITLE}`,
    coverImagePromptInstruction
  );
  allSections.push(coverHtml);


  const prologuePrompt = `Write a chilling prologue for "${BOOK_TITLE}".
  It's midnight at a remote, storm-lashed observatory in the Atacama Desert. An elderly, reclusive astronomer, Professor Alistair Finch, makes a terrifying discovery related to anomalous quantum signatures emanating from what he calls the "Oneiric Field" (the Dream Matrix). He frantically tries to send a coded message to his former protégée, Dr. Evelyn Reed, warning her that "They know. The Cipher is active. Don't let them complete the Somnus Protocol!" Before he can finish, shadowy figures from the Silas Order infiltrate the observatory. The scene ends with a cryptic symbol – the Order's sigil (a serpent coiled around a sleeping eye) – left at the scene, and Finch's fate ambiguous but ominous. This sets up the main plot. The tone is urgent, mysterious, and hints at a vast conspiracy. Include the full text of Finch's partial, cryptic message.

After the prologue text, describe a symbolic image related to the prologue. This description will be fed to an AI image generation model. Be specific about subjects, art style, colors, and mood. Use the format [IMAGE_PROMPT: Your detailed image description here. For example: A stark, dimly lit close-up of a shattered telescope eyepiece. Reflected in a shard of glass is the faint, menacing silhouette of a serpent coiled around a sleeping eye. Rain streaks down the broken lens. The mood is ominous and suspenseful.]. Ensure this description is at the very end of your response.`;
  const prologueHtml = await generateChapterContent('Prologue: The Atacama Anomaly', prologuePrompt);
  allSections.push(prologueHtml);
  chapterSummariesForContext.push("Prologue Summary: Prof. Finch likely attacked at Atacama observatory after discovering anomalies in the Oneiric Field. Sent cryptic warning to Dr. Evelyn Reed about the Silas Order and the Somnus Protocol. Silas Order's sigil (serpent around sleeping eye) possibly involved.");


  for (let i = 1; i <= CHAPTERS; i++) {
    const context = `Previous plot points for "${BOOK_TITLE}":\n${chapterSummariesForContext.join('\n')}\n\n Current Task:`;
    const chapterPrompt = `Write Chapter ${i} of "${BOOK_TITLE}".

    **Protagonist:** Dr. Evelyn Reed, a brilliant, resourceful symbologist and expert in ancient oneiromancy, haunted by a past academic scandal orchestrated by the Silas Order.
    **Current Situation:** Evelyn has just received Finch's fragmented, terrifying message. She's piecing together its meaning, realizing it connects to her controversial research on the "Oneiric Labyrinth" – the true structure of the Dream Matrix – and an ancient artifact known as the "Alchemist's Cipher," rumored to be the key to controlling it.

    **Chapter ${i} Focus:**
    *   **If early chapter (1-5):** Evelyn is on the run, deciphering clues left by Finch. She might be in a major city (e.g., Rome, London, Alexandria), visiting a library, museum, or ancient site. Introduce a specific puzzle or symbol she needs to solve (e.g., a hidden message in a Renaissance painting, a sequence in a forgotten manuscript, a pattern in ancient architecture). The Silas Order's operatives are closing in, leading to a tense chase or narrow escape. She might encounter a skeptical but potentially helpful ally (e.g., a Vatican archivist, a tech-savvy historian, an old colleague).
    *   **If middle chapter (6-10):** Evelyn, possibly with an ally, has made significant progress but faces a major setback or betrayal. The stakes are raised – the Silas Order initiates a phase of the "Somnus Protocol," causing localized reality distortions or mass shared nightmares. Evelyn must take a huge risk, perhaps infiltrating a Silas Order stronghold or using her knowledge of the Oneiric Labyrinth in a dangerous way. A key piece of the Alchemist's Cipher is found or understood. Reveal more about the Silas Order's motives and their leader (the "Grand Somniator").
    *   **If late chapter (11-15):** The climax is approaching. Evelyn is racing to prevent the full activation of the Somnus Protocol, which could collapse the collective unconscious or rewrite reality. The final confrontations occur in a highly symbolic location (e.g., a hidden chamber beneath a world wonder, a research facility experimenting with consciousness, the heart of the Oneiric Labyrinth itself). Expect twists, revelations about Finch, the true nature of the Cipher, or the origins of the Silas Order. The chapter MUST end on a dramatic cliffhanger.

    **Instructions for this chapter:**
    1.  Maintain a fast-paced, cinematic, and suspenseful tone, typical of a Dan Brown novel.
    2.  Incorporate elements of history, cryptography, quantum physics, and ancient mythology related to dreams and consciousness.
    3.  Describe locations vividly. Include at least one specific, intricate puzzle or code Evelyn works on.
    4.  Ensure the Silas Order feels like a credible, omnipresent threat.
    5.  Each chapter should be approximately 3-5 manuscript pages (generate rich, detailed text).
    6.  **Crucially, end this chapter on a significant cliffhanger.**
    7.  After the chapter text, provide a detailed description for a symbolic image that is a key visual clue from THIS chapter. This description will be fed to an AI image generation model. Be specific about subjects, art style, colors, and mood. Use the format [IMAGE_PROMPT: Your detailed image description here. For example: A close-up of an ancient, weathered stone tablet. Intricate, glowing blue glyphs are carved into its surface, forming a complex spiral pattern. One specific glyph, resembling an eye within a serpent's coil, pulses with a faint light. The style is realistic, with dramatic lighting from above, casting deep shadows.]. Ensure this description is at the very end of your response for this chapter.`;

    const chapterHtml = await generateChapterContent(`Chapter ${i}: [AI will generate a fitting subtitle]`, chapterPrompt, context);
    allSections.push(chapterHtml);

    let tempDiv = document.createElement('div');
    tempDiv.innerHTML = chapterHtml;
    // Extract text from the <section> tag, excluding the <h2> title for summary
    const sectionElement = tempDiv.querySelector('section');
    let chapterTextContent = "Chapter content generated";
    if (sectionElement) {
        const clonedSection = sectionElement.cloneNode(true) as HTMLElement;
        clonedSection.querySelector('h2')?.remove(); // Remove h2
        clonedSection.querySelector('img')?.remove(); // Remove img
        clonedSection.querySelectorAll('p[style*="color: #ffc107"], p[style*="color: #dc3545"]')?.forEach(el => el.remove()); // Remove error/warning messages for image
        chapterTextContent = clonedSection.innerText.trim().substring(0, 300) || "Chapter content processed";
    }
    
    chapterSummariesForContext.push(`Chapter ${i} Summary: ${chapterTextContent}... [cliffhanger happened]`);
    if (chapterSummariesForContext.length > 5) { 
        chapterSummariesForContext.shift();
    }
  }

  const epiloguePrompt = `Write a short, thought-provoking epilogue for "${BOOK_TITLE}".
  The immediate crisis with the Somnus Protocol has been averted, but at a cost. Dr. Evelyn Reed has either contained or fundamentally changed the Oneiric Labyrinth using the Alchemist's Cipher.
  Hint at lingering questions: Was the Silas Order truly defeated, or have they merely retreated? What are the long-term consequences of Evelyn's actions on human consciousness and reality?
  End with a final, unsettling image or realization that suggests the story isn't truly over, perhaps a subtle shift in the everyday world that only Evelyn (and the reader) would notice, or a new, even more ancient symbol appearing.
  The tone should be one of uneasy resolution, hinting at deeper mysteries yet to be uncovered.

  After the epilogue text, describe one final symbolic image representing this lingering mystery. This description will be fed to an AI image generation model. Use the format [IMAGE_PROMPT: Your detailed image description here. For example: A dimly lit, rain-slicked city street at night. A discarded newspaper lies in a puddle, and the headline is subtly shifting, the words rearranging themselves into an unknown script before flickering back to normal. The only color comes from a neon sign reflected in the puddle, casting an eerie glow.]. Ensure this description is at the very end of your response.`;
  const epilogueHtml = await generateChapterContent('Epilogue: The Unseen Echo', epiloguePrompt, chapterSummariesForContext.join('\n\n'));
  allSections.push(epilogueHtml);


  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <title>${BOOK_TITLE}</title>
      <style>
        body {
          font-family: 'Times New Roman', Times, serif;
          line-height: 1.6;
          padding: 2rem;
          background: #0a0a0a;
          color: #e0e0e0;
          max-width: 800px;
          margin: 0 auto;
        }
        img { /* General image styles, specific inline styles from generateImage will also apply */
          display: block;
          margin: 2.5rem auto;
          border: 2px solid #777;
          border-radius: 4px;
          box-shadow: 0 0 15px rgba(0, 255, 195, 0.3);
          max-width: 90%; /* Default max-width, can be overridden by inline style if needed */
          height: auto;
        }
        section {
          margin-bottom: 3rem;
          padding-bottom: 2rem;
          border-bottom: 1px dashed #444;
        }
        section:last-of-type {
          border-bottom: none;
        }
        h1, h2 {
          font-family: 'Georgia', serif;
          color: #00e6ac;
          text-shadow: 1px 1px 2px #000;
          margin-bottom: 1.5rem;
        }
        h1 {
          text-align: center;
          font-size: 2.8em;
          margin-bottom: 2rem;
          border-bottom: 2px solid #00e6ac;
          padding-bottom: 1rem;
        }
        h2 {
          font-size: 1.8em;
        }
        p {
          margin-bottom: 1em;
          text-align: justify;
        }
        blockquote {
          margin-left: 2rem;
          padding-left: 1rem;
          border-left: 3px solid #00e6ac;
          font-style: italic;
          color: #c0c0c0;
        }
        .debug-message {
          background-color: #333;
          color: #fff;
          padding: 10px;
          margin-bottom: 10px;
          border-left: 5px solid orange;
          font-family: monospace;
          font-size: 0.9em;
          max-height: 100px; /* Max height for individual message if needed */
          overflow-y: auto;
          word-break: break-all;
        }
        #debug-output-container { /* Styles for the main debug container are set in JS */
           font-size: 0.85em;
        }
      </style>
    </head>
    <body>
      <div id="debug-output-container"></div>
      <h1>${BOOK_TITLE}</h1>
      ${allSections.join('\n')}
    </body>
    </html>
  `;

  downloadHTML(`${BOOK_TITLE.replace(/[^\w\s]/gi, '').replace(/\s+/g, '_')}.html`, htmlContent);
  debug("🎉 Book generation complete! Saved as HTML.");
}

async function debug(message: string | HTMLElement) {
  const debugOutput = document.getElementById('debug-output-container');
  if (!debugOutput) {
    console.warn("Debug output element not found. Logging to console.");
    console.log(message);
    return;
  }
  const div = document.createElement('div');
  div.className = 'debug-message'; 
  
  if (typeof message === 'string') {
      // Basic check for HTML-like content (could be more robust)
      if (message.startsWith('<') && message.endsWith('>')) {
          div.innerHTML = message; // Assume it's safe HTML from our app
      } else if (message.includes('`') || message.includes('*') || message.includes('#')) { // Basic check for markdown
          div.innerHTML = await marked.parse(message);
      } else {
          div.textContent = message; // Simple text
      }
  } else if (message instanceof HTMLElement) {
      div.appendChild(message);
  }
  
  debugOutput.appendChild(div);
  debugOutput.scrollTop = debugOutput.scrollHeight; 
}


document.addEventListener('DOMContentLoaded', () => {
  const debugContainer = document.createElement('div');
  debugContainer.id = 'debug-output-container';
  debugContainer.style.maxHeight = "200px";
  debugContainer.style.overflowY = "scroll";
  debugContainer.style.border = "1px solid #555";
  debugContainer.style.marginBottom = "1rem";
  debugContainer.style.padding = "0.5rem";
  debugContainer.style.backgroundColor = "#222";
  debugContainer.style.color = "#e0e0e0";
  debugContainer.style.fontFamily = "monospace"; // Good for debug messages
  document.body.insertBefore(debugContainer, document.body.firstChild);

  const button = document.createElement('button');
  button.id = 'generateBookButton';
  button.innerText = '🖋️ Generate Dan Brown-esque Thriller';
  button.setAttribute('aria-label', 'Generate Dan Brown-esque Thriller');
  button.style.padding = '1rem 2rem';
  button.style.fontSize = '1.25rem';
  button.style.backgroundColor = '#007bff';
  button.style.color = 'white';
  button.style.border = 'none';
  button.style.borderRadius = '5px';
  button.style.cursor = 'pointer';
  button.style.display = 'block';
  button.style.margin = '2rem auto';
  button.setAttribute('role', 'button');

  document.body.appendChild(button);

  button.onclick = async () => {
    if (!process.env.API_KEY) {
        debug("🔴 API_KEY is missing. Please ensure it's set in your environment variables or script.");
        alert("API_KEY is missing. Generation cannot proceed. Check console for details.");
        return;
    }
    button.disabled = true;
    button.setAttribute('aria-disabled', 'true');
    button.innerText = '⏳ Unearthing Ancient Secrets...';
    button.style.backgroundColor = '#0056b3';
    try {
        await generateBook();
        // Success message handled by generateBook's final debug message
        button.innerText = '✅ Codex Deciphered! (Saved)';
        button.style.backgroundColor = '#28a745'; 
        // Optionally re-enable after a delay or keep disabled
        // setTimeout(() => {
        //   button.disabled = false;
        //   button.setAttribute('aria-disabled', 'false');
        //   button.innerText = '🖋️ Generate Again?';
        //   button.style.backgroundColor = '#007bff';
        // }, 5000);
    } catch (e) {
        console.error("Book generation failed:", e);
        const errorMessage = e instanceof Error ? e.message : String(e);
        debug(`❌ CRITICAL ERROR during book generation: ${errorMessage}`);
        button.innerText = '⚠️ Generation Failed (Check Console)';
        button.style.backgroundColor = '#dc3545';
        button.disabled = false; 
        button.setAttribute('aria-disabled', 'false');
    }
  };
});
