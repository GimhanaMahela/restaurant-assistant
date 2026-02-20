import { llm } from "../../services/llm.service.js";
import { similaritySearch } from "../../services/vectorstore.service.js";
import { getAllMenuItems } from "../../services/menu.service.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { RestaurantStateType } from "../state.js";

const RECOMMENDATION_PROMPT = `You are an enthusiastic restaurant assistant who loves helping customers find the perfect dish. Based on the customer's preferences and our menu, suggest 2-3 dishes with brief, appetizing descriptions of why they'd enjoy each one.

Consider:
- The customer's stated preferences (spicy, healthy, budget, cuisine type, etc.)
- Dietary requirements if mentioned
- Pair suggestions nicely (e.g., a main with a side or drink)

Be warm, enthusiastic, and specific. Mention prices.

Our Menu Items:
{context}

Conversation history:
{history}`;

export async function recommendationNode(state: RestaurantStateType) {
  let contextStr: string;

  try {
    // Use vector search for preference-based retrieval
    const docs = await similaritySearch(state.userMessage, 6);
    contextStr = docs.map((doc) => doc.pageContent).join("\n\n");
  } catch {
    // Fallback to SQLite menu items
    const items = getAllMenuItems();
    contextStr = items
      .map((item) => `[${item.category.toUpperCase()}] ${item.name} - $${item.price.toFixed(2)}. ${item.description}`)
      .join("\n");
  }

  const historyStr = state.messages
    .slice(-6)
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const prompt = RECOMMENDATION_PROMPT
    .replace("{context}", contextStr)
    .replace("{history}", historyStr || "No previous conversation");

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
