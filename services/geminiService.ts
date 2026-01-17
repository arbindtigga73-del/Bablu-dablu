
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getGameMessage = async (score: number, character: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `The player just finished a "Bablu Dablu" (Boonie Bears) forest runner game as ${character}. Their score was ${score}. 
      Generate a fun, short message (max 2 sentences) from either Bablu, Dablu, or Logger Vick (Lakkha) about this performance. 
      If it's a high score, the bears should be happy. If low, Vick should be mocking them.`,
      config: {
        temperature: 0.8,
      },
    });
    return response.text || "Keep protecting the forest!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The forest needs your help! Play again to stop Logger Vick!";
  }
};

export const getForestFact = async () => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-lite-latest",
      contents: "Tell me one short interesting fact about bears or forest conservation for kids.",
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "Bears love honey!";
  } catch (error) {
    return "Every tree counts in the forest!";
  }
};
