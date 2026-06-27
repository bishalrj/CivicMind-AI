import { GoogleGenAI } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not defined in environment variables.");
}

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const DEFAULT_GEMINI_MODEL = "gemini-3-flash-preview";
