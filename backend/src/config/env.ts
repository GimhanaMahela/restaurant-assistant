import dotenv from "dotenv";
import path from "path";

dotenv.config();

export const config = {
  GOOGLE_API_KEY: process.env.GOOGLE_API_KEY || "",
  CHROMA_URL: process.env.CHROMA_URL || "http://localhost:8000",
  PORT: parseInt(process.env.PORT || "3001", 10),
  DB_PATH: process.env.DB_PATH || path.join(process.cwd(), "data", "restaurant.db"),
  NODE_ENV: process.env.NODE_ENV || "development",
};

if (!config.GOOGLE_API_KEY) {
  // console.warn used here because logger isn't initialised yet at config load time
  console.warn("[WARNING] GOOGLE_API_KEY is not set. LLM features will not work.");
}
