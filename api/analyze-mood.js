// Vercel Function: POST /api/analyze-mood
// Reads the key from the GEMINI_API_KEY environment variable (no VITE_ prefix,
// so Vite never puts it in the browser bundle).
import { handleAnalyzeMood } from "../server/analyzeMood.js";

export async function POST(request) {
  return handleAnalyzeMood(request, {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
  });
}
