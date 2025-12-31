
// Use recommended imports for GoogleGenAI
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  /**
   * Generates a food image. 
   * If isPro is true, uses gemini-3-pro-image-preview (requires user-selected key).
   * If isPro is false, uses gemini-2.5-flash-image.
   */
  async generateFoodImage(itemPrompt: string, isPro: boolean = false): Promise<string | null> {
    try {
      // Create a new GoogleGenAI instance right before making an API call to ensure it uses the most up-to-date API key.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Use recommended model names: gemini-2.5-flash-image for standard, gemini-3-pro-image-preview for high-quality Pro mode.
      const modelName = isPro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
      const qualityPrompt = isPro 
        ? "Hyper-realistic Dave's Hot Chicken official food photography, 8k resolution, macro lens, perfect lighting, steam, vibrant textures."
        : "Professional food photography, realistic style, studio lighting.";

      const fullPrompt = `${itemPrompt}. ${qualityPrompt} Clean background, centered, no hands.`;
      
      const response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [{ text: fullPrompt }],
        },
        config: isPro ? {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          }
        } : {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      // Iterate through candidates and parts to find the image part as recommended.
      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }
      
      return null;
    } catch (error: any) {
      console.error("Generation Error:", error);
      // Implement robust handling for API errors and handle 'not found' by signaling auth error.
      const errorMsg = error.message || "";
      if (errorMsg.includes("403") || errorMsg.includes("permission") || errorMsg.includes("not found")) {
        throw new Error("AUTH_ERROR");
      }
      return null;
    }
  }
}

export const geminiService = new GeminiService();
