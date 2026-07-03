import { config } from "../config";

const EMBED_MODEL = "text-embedding-004";

export async function embedText(text: string): Promise<number[] | null> {
  if (!config.gemini.apiKey) return null;
  const trimmed = text.trim().slice(0, 8000);
  if (!trimmed) return null;

  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  const model = genAI.getGenerativeModel({ model: EMBED_MODEL });
  const result = await model.embedContent(trimmed);
  return result.embedding.values;
}
