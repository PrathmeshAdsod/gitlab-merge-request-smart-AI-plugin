import axios from 'axios';
import { config } from '../config';

export const callGemini = async (prompt: any) => {
  if (!config.ai.apiKey) {
      console.warn("No LLM_API_KEY provided. Skipping AI call.");
      return [];
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${config.ai.apiKey}`;
  const response = await axios.post(url, {
    contents: [{
      role: 'user',
      parts: [{ text: JSON.stringify(prompt) }]
    }]
  });

  try {
      const content = response.data.candidates[0].content.parts[0].text;
      // Clean up markdown code blocks if present
      const cleaned = content.replace(/```json\n?|```/g, '');
      return JSON.parse(cleaned);
  } catch (e) {
      console.error("Failed to parse AI response", e);
      return [];
  }
};
