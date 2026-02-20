import { Chroma } from "@langchain/community/vectorstores/chroma";
import { Document } from "@langchain/core/documents";
import { embeddings } from "./llm.service.js";
import { config } from "../config/env.js";

const COLLECTION_NAME = "restaurant_menu";

let vectorStoreInstance: Chroma | null = null;

async function getVectorStore(): Promise<Chroma> {
  if (!vectorStoreInstance) {
    vectorStoreInstance = new Chroma(embeddings, {
      collectionName: COLLECTION_NAME,
      url: config.CHROMA_URL,
    });
  }
  return vectorStoreInstance;
}

export async function ingestDocuments(docs: Document[]): Promise<void> {
  await Chroma.fromDocuments(docs, embeddings, {
    collectionName: COLLECTION_NAME,
    url: config.CHROMA_URL,
  });
  // Reset instance so it picks up new docs
  vectorStoreInstance = null;
}

export async function similaritySearch(query: string, k: number = 4): Promise<Document[]> {
  const store = await getVectorStore();
  return store.similaritySearch(query, k);
}

export async function getRetriever(k: number = 4) {
  const store = await getVectorStore();
  return store.asRetriever(k);
}
