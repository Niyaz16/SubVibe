import { GoogleGenAI, Type } from "@google/genai";
import { SmartExtractResult, Category, Frequency } from '../types';

// Helper to normalize extracted data
const mapToEnum = (value: string, enumObj: any, defaultValue: any) => {
  const normalized = Object.values(enumObj).find(
    (v) => (v as string).toLowerCase() === value?.toLowerCase()
  );
  return normalized || defaultValue;
};

export const parseSubscriptionText = async (text: string): Promise<SmartExtractResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract subscription details from this text: "${text}". 
      If the text implies a yearly cost, convert to a single payment amount. 
      Guess the category best fit. 
      If a date is mentioned (like "15th"), assume it's the next occurrence.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Name of the service" },
            price: { type: Type.NUMBER, description: "Cost per billing cycle" },
            frequency: { type: Type.STRING, description: "Monthly, Yearly, or Weekly" },
            category: { type: Type.STRING, description: "Entertainment, Software, Utilities, Fitness, or Other" },
            dueDateCandidate: { type: Type.STRING, description: "ISO Date string if detectable, else null" },
          },
          required: ["name", "price", "frequency", "category"],
        },
      },
    });

    const rawData = JSON.parse(response.text || "{}");

    return {
      name: rawData.name || "Unknown Subscription",
      price: rawData.price || 0,
      frequency: mapToEnum(rawData.frequency, Frequency, Frequency.MONTHLY),
      category: mapToEnum(rawData.category, Category, Category.OTHER),
      dueDateCandidate: rawData.dueDateCandidate,
    };
  } catch (error) {
    console.error("Gemini extraction failed", error);
    throw new Error("Could not extract subscription details. Please try again.");
  }
};

export const analyzeSpending = async (subscriptions: any[]): Promise<string> => {
  if (!process.env.API_KEY) return "Add your API Key to get insights.";
  if (subscriptions.length === 0) return "Add subscriptions to get insights.";

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Summarize for the model
  const summary = subscriptions.map(s => `${s.name}: $${s.price} (${s.frequency}), Usage: ${s.usageStatus}`).join('\n');

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze this subscription portfolio. Provide a brief, punchy vibe-check (max 2 sentences) on their spending habits and potential waste based on 'Used Rarely' or 'Unused' items.\n\n${summary}`,
  });

  return response.text || "Your spending looks okay, but keep an eye on unused items.";
}