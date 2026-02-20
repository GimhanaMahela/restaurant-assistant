import { llm } from "../../services/llm.service.js";
import { similaritySearch } from "../../services/vectorstore.service.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { RestaurantStateType } from "../state.js";

const MENUQA_PROMPT = `You are a friendly and knowledgeable restaurant assistant. Answer the customer's question based ONLY on the following menu information. If the information isn't in the provided context, politely say you don't have that information.

Format prices clearly and mention dietary tags when relevant. Be concise but helpful.

Menu Information:
{context}`;

export async function menuQANode(state: RestaurantStateType) {
  let contextStr: string;

  try {
    const docs = await similaritySearch(state.userMessage, 4);
    contextStr = docs.map((doc) => doc.pageContent).join("\n\n");
  } catch {
    // Fallback if ChromaDB is unavailable
    contextStr = "Menu information is temporarily unavailable. Please try again later.";
  }

  const prompt = MENUQA_PROMPT.replace("{context}", contextStr);

  const result = await llm.invoke([
    new SystemMessage(prompt),
    new HumanMessage(state.userMessage),
  ]);

  return {
    response: result.content as string,
    retrievedDocs: contextStr,
    messages: [
      { role: "user", content: state.userMessage },
      { role: "assistant", content: result.content as string },
    ],
  };
}
