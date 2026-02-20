import { StateGraph, START, END } from "@langchain/langgraph";
import { RestaurantState, type RestaurantStateType } from "./state.js";
import { routerNode } from "./nodes/router.node.js";
import { menuQANode } from "./nodes/menuqa.node.js";
import { recommendationNode } from "./nodes/recommendation.node.js";
import { orderManagerNode } from "./nodes/ordermanager.node.js";
import { llm } from "../services/llm.service.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const GENERAL_PROMPT = `You are a friendly restaurant assistant for "La Maison Gourmet", a diverse restaurant.
You can help customers with:
- Browsing the menu and asking about dishes
- Getting personalized food recommendations
- Placing and managing orders

Keep responses brief, warm, and helpful. If someone greets you, welcome them and let them know what you can help with.
If someone asks something unrelated to the restaurant, politely redirect them to food-related topics.`;

async function generalResponseNode(state: RestaurantStateType) {
  const result = await llm.invoke([
    new SystemMessage(GENERAL_PROMPT),
    new HumanMessage(state.userMessage),
  ]);

  return {
    response: result.content as string,
    messages: [
      { role: "user", content: state.userMessage },
      { role: "assistant", content: result.content as string },
    ],
  };
}

function routeByIntent(state: RestaurantStateType): string {
  switch (state.intent) {
    case "menu_query":
      return "menuqa";
    case "recommendation":
      return "recommendation";
    case "order":
      return "ordermanager";
    case "general":
    default:
      return "general_response";
  }
}

const workflow = new StateGraph(RestaurantState)
  .addNode("router", routerNode)
  .addNode("menuqa", menuQANode)
  .addNode("recommendation", recommendationNode)
  .addNode("ordermanager", orderManagerNode)
  .addNode("general_response", generalResponseNode)
  .addEdge(START, "router")
  .addConditionalEdges("router", routeByIntent, [
    "menuqa",
    "recommendation",
    "ordermanager",
    "general_response",
  ])
  .addEdge("menuqa", END)
  .addEdge("recommendation", END)
  .addEdge("ordermanager", END)
  .addEdge("general_response", END);

export const restaurantGraph = workflow.compile();
