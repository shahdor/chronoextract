import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini client
// Note: API key must be provided via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Extracts dates from a base64 encoded image, sorts them, and returns them in YYYY-MM-DD format.
 * @param base64Image The raw base64 string (without data URI prefix)
 * @param mimeType The mime type of the image (e.g., 'image/png')
 */
export const extractDatesFromImage = async (base64Image: string, mimeType: string): Promise<string[]> => {
  try {
    const modelId = 'gemini-2.5-flash';

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `
              Analyze this image and identify every date string visible. 
              1. Scan the image thoroughly from top to bottom, left to right.
              2. Extract every date found.
              3. Convert each date to the strict ISO 8601 format: YYYY-MM-DD.
              4. If a date is incomplete or ambiguous, use your best judgment based on context, but prefer standard formats.
              
              Return the result strictly as a JSON array of strings.
            `,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A date in YYYY-MM-DD format",
          },
        },
        // We set a moderate temperature to allow for flexible reading but strict formatting
        temperature: 0.1,
      },
    });

    if (response.text) {
      const parsedDates = JSON.parse(response.text) as string[];
      // Robust client-side sorting to ensure oldest-to-newest order
      // YYYY-MM-DD format allows for simple string comparison
      return parsedDates.sort((a, b) => a.localeCompare(b));
    }

    throw new Error("No response text received from Gemini.");
  } catch (error) {
    console.error("Error extracting dates:", error);
    throw error;
  }
};