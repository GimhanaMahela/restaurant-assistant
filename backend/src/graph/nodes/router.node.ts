import { llm } from "../../services/llm.service.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { RestaurantStateType } from "../state.js";

const ROUTER_PROMPT = `You are an intent classifier for a restaurant assistant. Classify the user's message into exactly one of these categories:

- menu_query: Questions about the menu, ingredients, allergens, prices, what dishes are available, dietary options
- recommendation: Requests for suggestions, "what should I order", "suggest something spicy/healthy/cheap", preference-based requests
- order: Placing an order, adding/removing items, viewing cart, checkout, confirming order, modifying quantities
- general: Greetings, thanks, goodbye, restaurant hours, location, off-topic questions

Recent conversation context:
{context}

Respond with ONLY the category name, nothing else. No explanation.`;

export async function routerNode(state: RestaurantStateType) {
  const recentMessages = state.messages.slice(-4);
  const contextStr = recentMessages
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const prompt = ROUTER_PROMPT.replace("{context}", contextStr || "No previous context");

  const result = await llm.invoke([
    new SystemMessage(prompt),
    new HumanMessage(state.userMessage),
  ]);

  const intent = (result.content as string).trim().toLowerCase();

  // Validate intent
  const validIntents = ["menu_query", "recommendation", "order", "general"];
  const classifiedIntent = validIntents.includes(intent) ? intent : "general";

  return { intent: classifiedIntent };
}
