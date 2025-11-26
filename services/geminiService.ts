import { GoogleGenAI, Type } from "@google/genai";
import { RoomType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateRoomDetails = async (
  type: RoomType
): Promise<{ description: string; amenities: string[] }> => {
  if (!ai) {
    return {
      description: "AI service unavailable. Please configure API_KEY.",
      amenities: ["Standard Wifi", "TV"]
    };
  }

  const prompt = `Generate a JSON object containing a 'description' (max 25 words, inviting and luxurious) and 'amenities' (array of 4-5 premium strings) for a hotel room of type "${type}".`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                description: { type: Type.STRING },
                amenities: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
        }
      }
    });
    
    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini generation error:", error);
    return {
        description: "A comfortable room with great amenities.",
        amenities: ["Wi-Fi", "TV", "Coffee Maker", "AC"]
    };
  }
};

export const generateDailyInsight = async (stats: string): Promise<string> => {
  if (!ai) return "Add your API Key to see AI-powered insights here.";

  const prompt = `Act as a senior hotel manager. Analyze these daily statistics and give a 1-sentence strategic advice: ${stats}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini generation error:", error);
    return "Monitor occupancy levels closely to maximize revenue.";
  }
};