/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {GoogleGenAI, GenerateContentResponse} from '@google/genai';
import {marked} from 'marked';
import html2pdf from 'html2pdf.js';

const GEMINI_API_KEY = process.env.API_KEY;

async function debug(...args: Array<string | Error | unknown>) {
  const turn = document.createElement('div');
  const promises = args.map(
    async (arg) => {
      const argStr = (arg instanceof Error) ? `Error: ${arg.message}\n${arg.stack}` : String(arg);
      // Ensure argStr is a string before passing to marked.parse
      return await marked.parse(typeof argStr === 'string' ? argStr : JSON.stringify(argStr));
    }
  );
  const strings = await Promise.all(promises);
  turn.innerHTML = strings.join('<br><hr><br>');
  document.body.prepend(turn);
  turn.style.backgroundColor = '#f0f0f0';
  turn.style.border = '1px solid #ccc';
  turn.style.padding = '10px';
  turn.style.marginBottom = '10px';
  turn.style.whiteSpace = 'pre-wrap';
  turn.style.fontFamily = 'monospace';
}

const BOOK_TITLE = 'Inceptum: Echoes of the Dream Matrix';
const CHAPTERS = 5; // Reduced for faster testing, adjust as needed

const bookContainer = document.createElement('div');
bookContainer.id = 'book';
document.body.appendChild(bookContainer);

const loadingIndicator = document.createElement('div');
loadingIndicator.id = 'loading-indicator';
loadingIndicator.textContent = 'Initializing book generation...';
loadingIndicator.style.position = 'fixed';
loadingIndicator.style.top = '20px';
loadingIndicator.style.left = '50%';
loadingIndicator.style.transform = 'translateX(-50%)';
loadingIndicator.style.padding = '10px 20px';
loadingIndicator.style.backgroundColor = 'rgba(0,0,0,0.7)';
loadingIndicator.style.color = 'white';
loadingIndicator.style.borderRadius = '5px';
loadingIndicator.style.zIndex = '1000';
loadingIndicator.style.display = 'none';
document.body.appendChild(loadingIndicator);

const imageLoadPromises: Promise<void>[] = [];

const addImageToBook = (base64Data: string, mimeType: string, altText: string = 'Generated image') => {
  const img = new Image();
  const loadPromise = new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (err) => { // err is Event | string. Note: The TS error targets the 'err' param usage, error message might point to line 63, while the cast was on original line 64.
      console.error('Image failed to load:', altText, err);
      // Fix: The 'err' parameter from img.onerror is of type Event | string, not an Error object.
      // Casting 'err' to 'Error' (i.e., 'err as Error') is incorrect and caused the type error.
      // The 'debug' function handles various argument types, including stringifying non-Error objects.
      debug(`Error: Image failed to load: ${altText}`, err);
      resolve(); // Resolve even on error to not block PDF generation
    };
  });
  imageLoadPromises.push(loadPromise);
  img.src = `data:${mimeType};base64,${base64Data}`;
  img.alt = altText;
  img.setAttribute('aria-label', altText);
  img.style.maxWidth = '100%'; // Ensure images are responsive
  img.style.height = 'auto';
  bookContainer.appendChild(img);
};

function extractImagePrompt(text: string, marker: string): string | null {
    const regex = new RegExp(`${marker}\\s*([\\s\\S]+)`);
    const match = text.match(regex);
    if (match && match[1]) {
        return match[1].trim();
    }
    // Fallback if the primary marker is not found, try to find any "Image Prompt:"
    const fallbackRegex = /Image Prompt:\s*([\s\\S]+)/im;
    const fallbackMatch = text.match(fallbackRegex);
    if (fallbackMatch && fallbackMatch[1]) {
      // Attempt to clean up potential issues if it grabs too much
      const lines = fallbackMatch[1].trim().split('\n');
      // Assume the prompt is usually a single paragraph or a few lines, not the rest of the document.
      // This is a heuristic. Better to ensure the LLM follows the marker strictly.
      return lines.slice(0, 5).join('\n').trim();
    }
    console.warn(`Could not extract image prompt with marker: ${marker} from text:`, text);
    debug(`Warning: Could not extract image prompt with marker: ${marker}`);
    return null;
}


async function generateInceptionBook() {
  loadingIndicator.style.display = 'block';
  const ai = new GoogleGenAI({apiKey: GEMINI_API_KEY});

  // --- Generate Book Cover ---
  loadingIndicator.textContent = 'Generating book cover description and prompt...';
  const coverStatus = document.createElement('p');
  coverStatus.textContent = 'Generating book cover details...';
  bookContainer.appendChild(coverStatus);

  const coverTextPrompt = `Generate a brief, compelling text description for a book cover titled "${BOOK_TITLE}". This description will be displayed near the cover. Then, on a new line, provide a detailed image generation prompt for this cover, starting with 'Cover Image Prompt: '. The image prompt should be suitable for an AI image generator to create a surreal, inception-like dreamscape style cover with floating architecture, recursive staircases, and dream logic visuals. Ensure 'Cover Image Prompt: ' is on its own line and is followed by the prompt.`;
  
  let coverDescription = '';
  let coverImagePrompt = '';

  try {
    const coverTextResponse: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-04-17',
      contents: coverTextPrompt,
    });
    const fullCoverText = coverTextResponse.text;
    
    coverImagePrompt = extractImagePrompt(fullCoverText, 'Cover Image Prompt:') || `A surreal book cover for "${BOOK_TITLE}" featuring dream-like landscapes and impossible geometry.`; // Fallback prompt
    coverDescription = fullCoverText.replace(/Cover Image Prompt:[\s\S]*/im, '').trim();

    if (coverDescription) {
      const coverDescDiv = document.createElement('section');
      coverDescDiv.innerHTML = await marked.parse(`## ${BOOK_TITLE}\n\n### Cover Description\n\n${coverDescription}`);
      bookContainer.appendChild(coverDescDiv);
    }
    coverStatus.textContent = 'Cover description generated. Generating cover image...';
    loadingIndicator.textContent = 'Generating cover image...';

    if (coverImagePrompt) {
      const imageResponse = await ai.models.generateImages({
          model: 'imagen-3.0-generate-002',
          prompt: coverImagePrompt,
          config: {numberOfImages: 1, outputMimeType: 'image/jpeg'},
      });
      if (imageResponse.generatedImages && imageResponse.generatedImages[0]?.image?.imageBytes) {
          addImageToBook(imageResponse.generatedImages[0].image.imageBytes, imageResponse.generatedImages[0].image.mimeType ?? 'image/jpeg', `Book cover for ${BOOK_TITLE}`);
          coverStatus.textContent = 'Book cover generated.';
      } else {
          const errorMsg = 'Cover image generation did not return an image.';
          console.error(errorMsg, imageResponse);
          debug(errorMsg, imageResponse as any);
          coverStatus.textContent = 'Failed to generate cover image.';
      }
    } else {
        coverStatus.textContent = 'Cover image prompt extraction failed. Skipping image.';
    }
  } catch (error) {
    console.error('Error generating cover content:', error);
    debug('Error during cover generation:', error as Error);
    coverStatus.textContent = 'Error generating cover.';
  }


  // --- Generate Chapters ---
  for (let i = 1; i <= CHAPTERS; i++) {
    const chapterStatus = document.createElement('p');
    chapterStatus.textContent = `Generating Chapter ${i} text and prompt...`;
    bookContainer.appendChild(chapterStatus);
    loadingIndicator.textContent = `Generating Chapter ${i} of ${CHAPTERS} (text & prompt)...`;

    const chapterTextPrompt = `You are writing Chapter ${i} of a surreal inception-like story called "${BOOK_TITLE}". Write the chapter content (around 300-500 words), which must include a unique plot twist involving layers of dream states, identity paradoxes, or recursive reality. After the chapter text, on a new line, provide a detailed image generation prompt for an illustration that visually represents a key scene or setting from this chapter. Start this line with 'Illustration Prompt: '. Ensure 'Illustration Prompt: ' is on its own line and is followed by the prompt.`;

    let fullChapterTextAccumulated = '';
    try {
      const chapterResponseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash-preview-04-17',
        contents: chapterTextPrompt,
      });

      for await (const chunk of chapterResponseStream) {
        const text = chunk.text;
        if (text) {
          fullChapterTextAccumulated += text;
        }
      }
      
      const chapterImagePrompt = extractImagePrompt(fullChapterTextAccumulated, 'Illustration Prompt:') || `A key scene from Chapter ${i} of ${BOOK_TITLE}, surreal and dream-like.`; // Fallback prompt
      const chapterContent = fullChapterTextAccumulated.replace(/Illustration Prompt:[\s\S]*/im, '').trim();

      if (chapterContent) {
        const chapterDiv = document.createElement('section');
        chapterDiv.setAttribute('aria-labelledby', `chapter-heading-${i}`);
        const safeBookTitle = BOOK_TITLE.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        chapterDiv.innerHTML = await marked.parse(`<h2 id="chapter-heading-${i}">Chapter ${i}</h2>\n\n${chapterContent}`);
        bookContainer.appendChild(chapterDiv);
      }
      chapterStatus.textContent = `Chapter ${i} text generated. Generating illustration...`;
      loadingIndicator.textContent = `Generating Chapter ${i} of ${CHAPTERS} (illustration)...`;

      if (chapterImagePrompt) {
          const imageResponse = await ai.models.generateImages({
              model: 'imagen-3.0-generate-002',
              prompt: chapterImagePrompt,
              config: {numberOfImages: 1, outputMimeType: 'image/jpeg'},
          });

          if (imageResponse.generatedImages && imageResponse.generatedImages[0]?.image?.imageBytes) {
              addImageToBook(imageResponse.generatedImages[0].image.imageBytes, imageResponse.generatedImages[0].image.mimeType ?? 'image/jpeg', `Illustration for Chapter ${i} of ${BOOK_TITLE}`);
              chapterStatus.textContent = `Chapter ${i} fully generated.`;
          } else {
              const errorMsg = `Chapter ${i} image generation did not return an image.`;
              console.error(errorMsg, imageResponse);
              debug(errorMsg, imageResponse as any);
              chapterStatus.textContent = `Failed to generate Chapter ${i} illustration.`;
          }
      } else {
           chapterStatus.textContent = `Chapter ${i} illustration prompt extraction failed. Skipping image.`;
      }

    } catch (error) {
      console.error(`Error generating Chapter ${i} content:`, error);
      debug(`Error during Chapter ${i} generation:`, error as Error);
      chapterStatus.textContent = `Error generating Chapter ${i}.`;
    }
    // Optional delay
    // await new Promise((res) => setTimeout(res, 500)); 
  }

  loadingIndicator.textContent = 'All content generated. Waiting for images to load...';
  
  try {
    await Promise.all(imageLoadPromises);
    console.log('All images loaded successfully.');
    debug('All images loaded. Preparing PDF...');
    loadingIndicator.textContent = 'Images loaded. Generating PDF... This may take a moment.';
  } catch (error) {
    console.error('Error loading one or more images for the book:', error);
    debug('Error loading images. PDF might be incomplete.', error as Error);
    loadingIndicator.textContent = 'Error loading images. PDF generation will proceed but may be incomplete.';
  }
  
  const pdfFilename = `${BOOK_TITLE.replace(/[^\w\s-]/g, '').replace(/[\s:]+/g, '_')}.pdf`;
  const opt = {
    margin: [0.75, 0.5, 0.75, 0.5], // inches [top, left, bottom, right]
    filename: pdfFilename,
    html2canvas: {
      scale: 1, // Reduced scale for testing, was 2.
      useCORS: true, // For images loaded from other domains (not strictly needed for data URLs but good practice).
      logging: true, // Enable html2canvas logging for more detailed console output.
      // allowTaint: true, // Removed: Not needed for data URLs and useCORS, can sometimes cause issues.
      // imageTimeout: 0, // Removed: Use default html2canvas timeout instead of no timeout.
    },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    // pagebreak: { mode: ['avoid-all', 'css', 'legacy'], before: 'section' } // Temporarily removed for debugging.
  };

  html2pdf().from(bookContainer).set(opt).save().then(() => {
    loadingIndicator.textContent = 'PDF generated and saved!';
    debug(`PDF generation complete and saved as ${pdfFilename}.`);
  }).catch((pdfError) => {
    loadingIndicator.textContent = 'Error generating PDF.';
    console.error("PDF Generation Error: ", pdfError);
    debug('Error during PDF generation.', pdfError as Error);
  }).finally(() => {
     setTimeout(() => { loadingIndicator.style.display = 'none'; }, 5000);
  });
}

async function main() {
  try {
    await generateInceptionBook();
  } catch (e) {
    console.error('Unhandled error in main:', e);
    debug('A critical error occurred during book generation:', e as Error);
    loadingIndicator.textContent = 'An error occurred. Please check console.';
    // Keep indicator visible on error, or hide after a delay
    // setTimeout(() => { loadingIndicator.style.display = 'none'; }, 5000);
  }
}

main();
