import { ChromaClient } from "chromadb";
import { config } from "./env.js";

const chromaClient = new ChromaClient({
  path: config.CHROMA_URL,
});

export async function getCollection(name: string = "restaurant_menu") {
  return chromaClient.getOrCreateCollection({ name });
}

export { chromaClient };
