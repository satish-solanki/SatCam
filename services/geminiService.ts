import { GoogleGenAI } from "@google/genai";
import { GeoLocation } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface AnalysisResult {
  description: string;
  locationName?: string;
}

export const analyzeImageContent = async (base64Data: string, location?: GeoLocation): Promise<AnalysisResult> => {
  try {
    // Strip prefix if present (data:image/jpeg;base64,)
    const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");

    let prompt = "Analyze this image. Describe the main subject and setting briefly in one or two sentences.";
    
    if (location) {
      prompt += ` The image was taken at GPS coordinates: Latitude ${location.latitude}, Longitude ${location.longitude}. Based on these coordinates and the visual landmarks in the photo, identify the specific place name, business, park, or street address. Format your response exactly as follows:\nLocation: [Place Name or Address]\nDescription: [Visual Description]`;
    } else {
      prompt += " Format your response exactly as follows:\nLocation: Unknown\nDescription: [Visual Description]";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    const text = response.text || "";
    
    // Parse the structured response
    const locationMatch = text.match(/Location:\s*(.*?)(\n|$)/i);
    const descriptionMatch = text.match(/Description:\s*([\s\S]*)/i);

    const locationName = locationMatch ? locationMatch[1].trim() : undefined;
    let description = descriptionMatch ? descriptionMatch[1].trim() : text;
    
    // Fallback if parsing fails but text exists
    if (!descriptionMatch && !locationMatch && text) {
        description = text;
    }

    // Cleanup if the model literally says "Unknown" or similar placeholders
    const finalLocationName = (locationName && locationName.toLowerCase() !== 'unknown') ? locationName : undefined;

    return { 
      description, 
      locationName: finalLocationName 
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { description: "Unable to analyze image at this time." };
  }
};