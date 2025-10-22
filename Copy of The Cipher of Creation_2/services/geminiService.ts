
import { GoogleGenAI } from "@google/genai";
import type { Chapter, ChapterOutline } from '../types';
import { STORY_PREMISE } from "../constants/story";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, this might be handled more gracefully,
  // but for this context, we assume the key is present.
  console.warn("API_KEY environment variable is not set. The app will not function correctly.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export async function generateChapterContent(
  chapterOutline: ChapterOutline,
  previousChapters: Chapter[]
): Promise<string> {
  try {
    const storySoFar = previousChapters.length > 0 
      ? previousChapters.map(c => `Chapter ${c.number}: ${c.title}\n${c.content}`).join('\n\n---\n\n')
      : "This is the first chapter.";

    const prompt = `
      You are a master thriller author, writing a novel called "The Cipher of Creation". 
      Your style is similar to Dan Brown, focusing on intellectual puzzles, ancient secrets, and technological intrigue, but without violence.
      The mood should be atmospheric and suspenseful.

      **Overall Story Premise:**
      ${STORY_PREMISE}

      **Story So Far (Summary of previous chapters):**
      ${storySoFar}

      **Your Task:**
      Write Chapter ${chapterOutline.chapter}: ${chapterOutline.title}.

      **Chapter Outline to Follow:**
      ${chapterOutline.description}

      Please write a compelling and atmospheric chapter of about 500-700 words.
      Follow the provided chapter outline closely and ensure the story continues seamlessly from the previous chapters.
      Maintain a suspenseful and intellectual tone throughout.
      Do not add any introductory or concluding remarks like "Here is the chapter:" or "I hope you enjoyed it." Just provide the chapter text directly.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error generating chapter content:", error);
    if (error instanceof Error) {
        return `Error generating chapter: ${error.message}`;
    }
    return "An unknown error occurred while generating the chapter.";
  }
}
