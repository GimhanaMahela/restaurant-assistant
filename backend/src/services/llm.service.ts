import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { config } from "../config/env.js";

export const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash",
  apiKey: config.GOOGLE_API_KEY,
  temperature: 0.3,
  maxOutputTokens: 1024,
});

export const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "text-embedding-004",
  apiKey: config.GOOGLE_API_KEY,
});
