
import { GoogleGenAI, GenerateContentParameters } from "@google/genai";

const MAX_RETRIES = 3;
const INITIAL_DELAY = 1000;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const aiService = {
  async generateWithRetry(params: GenerateContentParameters, retryCount = 0): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    try {
      const response = await ai.models.generateContent(params);
      return response;
    } catch (error: any) {
      const isRateLimit = error?.message?.includes('429') || error?.status === 429;
      
      if (isRateLimit && retryCount < MAX_RETRIES) {
        const delay = INITIAL_DELAY * Math.pow(2, retryCount);
        console.warn(`Rate limit hit. Retrying in ${delay}ms... (Attempt ${retryCount + 1}/${MAX_RETRIES})`);
        await sleep(delay);
        return this.generateWithRetry(params, retryCount + 1);
      }
      
      throw error;
    }
  }
};
