
import { GoogleGenAI, Type } from "@google/genai";
import { BookMetadata } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function fetchBookMetadata(isbn: string): Promise<BookMetadata | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for book details with ISBN: ${isbn}. 
      Return the following fields in a strict JSON format: title, author, publisher, publishedDate, description.
      Ensure the data is accurate and retrieved from web search results.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (!text) return null;

    // Since we are using googleSearch, the model might include conversational text.
    // We attempt to find the JSON block in the response.
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const rawData = jsonMatch ? JSON.parse(jsonMatch[0]) : null;

    if (rawData) {
      // Extract grounding sources from the metadata
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = chunks
        .map((chunk: any) => ({
          title: chunk.web?.title || "Search Result",
          uri: chunk.web?.uri
        }))
        .filter((s: any) => s.uri);

      return {
        ...rawData,
        sources: sources.length > 0 ? sources : undefined
      };
    }
    
    return null;
  } catch (error) {
    console.error("Error fetching book metadata:", error);
    return null;
  }
}
