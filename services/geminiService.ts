
import { GoogleGenAI } from "@google/genai";
import { ImageItem } from "../types";

// Always initialize the client with the API key from process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCollageDescription = async (images: ImageItem[]): Promise<string> => {
  if (images.length === 0) return "No images uploaded yet.";

  try {
    const prompt = "Look at these images and provide a creative 1-sentence title or theme for a collage featuring all of them.";
    
    // Convert first few images to base64 for Gemini to see context
    const parts = await Promise.all(
      images.slice(0, 3).map(async (img) => {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
        });
        reader.readAsDataURL(img.file);
        const data = await base64Promise;
        return {
          inlineData: {
            data,
            mimeType: img.file.type,
          },
        };
      })
    );

    // Use gemini-3-flash-preview for the generation task.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [...parts, { text: prompt }] },
    });

    // Access the generated text via the .text property getter.
    return response.text || "My Creative Collection";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "A Beautiful Collection";
  }
};
