
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the API client
const getAi = () => {
  if (!process.env.API_KEY) return null;
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Checks if the content is appropriate for an educational setting.
 * Returns 'safe' or 'flagged'.
 */
export const checkContentSafety = async (content: string): Promise<'safe' | 'flagged'> => {
  const ai = getAi();
  if (!ai) return 'safe'; // Default to safe if no key, but skip AI features anyway

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Evaluate the following note content for educational appropriateness. 
      Flag content that contains extreme violence, hate speech, or explicit adult material.
      Respond ONLY with the word "SAFE" or "FLAGGED".
      
      Content: ${content.replace(/<[^>]*>?/gm, '').substring(0, 2000)}`,
    });
    
    const result = response.text?.trim().toUpperCase();
    return result === 'FLAGGED' ? 'flagged' : 'safe';
  } catch (error) {
    console.error("Moderation Error:", error);
    return 'safe'; // Fallback to safe on error to avoid blocking users unnecessarily
  }
};

export const summarizeNote = async (content: string): Promise<string> => {
  const ai = getAi();
  if (!ai) return "AI services currently unavailable (API key missing).";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Summarize the following educational note content into a concise, easy-to-read list of key takeaways for a student. Use bullet points: \n\n${content.replace(/<[^>]*>?/gm, '')}`,
    });
    return response.text || "Failed to generate summary.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating summary. Please try again later.";
  }
};

export const generateQuiz = async (content: string): Promise<string> => {
  const ai = getAi();
  if (!ai) return "AI services currently unavailable.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on the following study note, generate 3 practice quiz questions (multiple choice or short answer) to help the student test their knowledge. Format it nicely with Markdown:\n\n${content.replace(/<[^>]*>?/gm, '')}`,
    });
    return response.text || "Failed to generate quiz.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating quiz.";
  }
};
