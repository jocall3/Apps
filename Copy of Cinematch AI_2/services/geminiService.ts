
import { GoogleGenAI, Type } from "@google/genai";
import { MovieRecommendation } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const movieRecommendationSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: 'The full title of the recommended movie.',
      },
      year: {
        type: Type.INTEGER,
        description: 'The release year of the recommended movie.',
      },
      description: {
        type: Type.STRING,
        description: 'A brief, one-sentence description of the movie\'s plot or theme.',
      },
    },
    required: ["title", "year", "description"],
  },
};

export const getMovieRecommendations = async (movie: string): Promise<MovieRecommendation[]> => {
  try {
    const prompt = `Based on the movie "${movie}", recommend 3 similar movies. Provide the title, release year, and a brief, one-sentence description for each.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: movieRecommendationSchema,
      },
    });

    const responseText = response.text.trim();
    if (!responseText) {
      console.warn("Gemini API returned an empty response.");
      return [];
    }
    
    const recommendations: MovieRecommendation[] = JSON.parse(responseText);
    return recommendations;
  } catch (error) {
    console.error("Error fetching movie recommendations from Gemini API:", error);
    throw new Error("Failed to fetch movie recommendations.");
  }
};
