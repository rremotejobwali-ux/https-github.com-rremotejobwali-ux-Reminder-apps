import { GoogleGenAI, Type } from "@google/genai";
import { Priority, ParsedReminderData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseNaturalLanguageReminder = async (input: string): Promise<ParsedReminderData> => {
  const currentDateTime = new Date().toISOString();
  
  const prompt = `
    Current Date and Time: ${currentDateTime}.
    
    User Input: "${input}"
    
    Extract the reminder details from the user input. 
    - If a specific date/time is mentioned (e.g., "tomorrow at 5pm", "in 2 hours"), calculate the ISO 8601 string based on the Current Date and Time.
    - If no time is specified but a date is, default to 09:00:00 local time on that date.
    - If no date is specified at all, set dueDateTime to null.
    - Infer priority based on urgency words (e.g., "urgent", "asap" -> HIGH). Default to MEDIUM.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A concise title for the reminder" },
          description: { type: Type.STRING, description: "Additional details or context, empty string if none" },
          dueDateTime: { type: Type.STRING, description: "The calculated ISO 8601 date time string, or null if not found", nullable: true },
          priority: { type: Type.STRING, enum: [Priority.LOW, Priority.MEDIUM, Priority.HIGH] }
        },
        required: ["title", "priority", "description"],
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from AI");
  }

  try {
    return JSON.parse(text) as ParsedReminderData;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Failed to parse reminder details.");
  }
};