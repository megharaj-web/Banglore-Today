import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function fetchCityInfo(city: string): Promise<GenerateContentResponse> {
  const prompt = `
    Explain the weather forecast, recent news, top political news, top world news headlines, top sports news, upcoming big events, and recent stock market news relevant to ${city}, India.
    Provide a concise summary for each.
    Structure the response as a single, valid JSON object with seven keys: "weatherForecast" (string), "recentNews" (string), "politicalNews" (string), "worldNews" (string), "sportsNews" (string), "upcomingEvents" (string), and "stockMarketNews" (string).
    Do not wrap the JSON in markdown backticks.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return response;
  } catch (error) {
    console.error(`Error fetching data for ${city} from Gemini API:`, error);
    throw error;
  }
}