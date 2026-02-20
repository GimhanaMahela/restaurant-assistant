import { llm } from "../../services/llm.service.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import * as orderService from "../../services/order.service.js";
import { searchMenuItems, getAllMenuItems } from "../../services/menu.service.js";
import { findItemMatches } from "../../utils/fuzzy-search.js";
import type { RestaurantStateType } from "../state.js";
import type { OrderAction } from "../../models/order.model.js";

const ORDER_EXTRACT_PROMPT = `You are an order extraction assistant. Extract the order action from the customer's message.

Available menu items:
{menu_items}

Current order:
{current_order}

Return a JSON object with these fields:
- action: one of "add_item", "remove_item", "update_quantity", "view_order", "confirm_order", "cancel_order"
- item_name: the menu item name (use the closest match from the menu, must be exact menu item name)
- quantity: number (default 1)
- special_instructions: any special requests (default empty string)

If the user wants to see their order, use "view_order".
If the user wants to checkout/confirm/place their order, use "confirm_order".
If the user wants to cancel, use "cancel_order".

Return ONLY valid JSON, no explanation. Example:
{"action": "add_item", "item_name": "Margherita Pizza", "quantity": 2, "special_instructions": "extra cheese"}`;

export async function orderManagerNode(state: RestaurantStateType) {
  const currentOrder = orderService.getOrderWithItems(state.sessionId);
  const menuItems = getAllMenuItems();

  const menuListStr = menuItems
    .map((item) => `- ${item.name} ($${item.price.toFixed(2)}) [${item.category}]`)
    .join("\n");

  const orderStr = currentOrder && currentOrder.items.length > 0
    ? currentOrder.items
        .map((item) => `- ${item.item_name} x${item.quantity} ($${(item.unit_price * item.quantity).toFixed(2)})`)
        .join("\n") + `\nTotal: $${currentOrder.total.toFixed(2)}`
    : "Empty - no items yet";

  const prompt = ORDER_EXTRACT_PROMPT
    .replace("{menu_items}", menuListStr)
    .replace("{current_order}", orderStr);

  const result = await llm.invoke([
    new SystemMessage(prompt),
    new HumanMessage(state.userMessage),
  ]);

  let action: OrderAction;
  try {
    const content = (result.content as string).trim();
    // Extract JSON from possible markdown code blocks
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    action = JSON.parse(jsonMatch ? jsonMatch[0] : content) as OrderAction;
  } catch {
    return {
      response: "I'm sorry, I couldn't understand your order request. Could you please rephrase? For example: 'Add 2 Margherita Pizzas' or 'Show my order'.",
      messages: [
        { role: "user", content: state.userMessage },
        { role: "assistant", content: "I couldn't understand the order request." },
      ],
    };
  }

  let response: string;
  let orderUpdate: Record<string, unknown> | null = null;

  switch (action.action) {
    case "add_item": {
      const itemName = action.item_name || "";
      const quantity = action.quantity || 1;

      // Find the menu item using fuzzy-search utility
      const matches = findItemMatches(itemName, searchMenuItems);

      if (matches.length === 0) {
        response = `I couldn't find "${itemName}" on our menu. Would you like to see our full menu or try a different item?`;
      } else if (matches.length === 1) {
        const menuItem = matches[0];
        const updatedOrder = orderService.addItemToOrder(
          state.sessionId,
          menuItem.id,
          quantity,
          action.special_instructions || ""
        );
        response = `Added ${quantity}x **${menuItem.name}** ($${menuItem.price.toFixed(2)} each) to your order.${action.special_instructions ? ` Note: ${action.special_instructions}` : ""}\n\n**Current total: $${updatedOrder.total.toFixed(2)}**`;
        orderUpdate = {
          action: "add_item",
          items: updatedOrder.items.map((i) => ({ name: i.item_name, quantity: i.quantity, price: i.unit_price })),
          total: updatedOrder.total,
        };
      } else {
        // Multiple matches - find exact or closest
        const exactMatch = matches.find(
          (m) => m.name.toLowerCase() === itemName.toLowerCase()
        );
        if (exactMatch) {
          const updatedOrder = orderService.addItemToOrder(
            state.sessionId,
            exactMatch.id,
            quantity,
            action.special_instructions || ""
          );
          response = `Added ${quantity}x **${exactMatch.name}** ($${exactMatch.price.toFixed(2)} each) to your order.\n\n**Current total: $${updatedOrder.total.toFixed(2)}**`;
          orderUpdate = {
            action: "add_item",
            items: updatedOrder.items.map((i) => ({ name: i.item_name, quantity: i.quantity, price: i.unit_price })),
            total: updatedOrder.total,
          };
        } else {
          const matchList = matches.slice(0, 5).map((m) => `- **${m.name}** - $${m.price.toFixed(2)}`).join("\n");
          response = `I found multiple items matching "${itemName}":\n${matchList}\n\nWhich one would you like to add?`;
        }
      }
      break;
    }

    case "remove_item": {
      const itemName = action.item_name || "";
      const matches = findItemMatches(itemName, searchMenuItems);
      if (matches.length > 0) {
        const updatedOrder = orderService.removeItemFromOrder(state.sessionId, matches[0].id);
        if (updatedOrder) {
          response = `Removed **${matches[0].name}** from your order.\n\n**Current total: $${updatedOrder.total.toFixed(2)}**`;
          orderUpdate = {
            action: "remove_item",
            items: updatedOrder.items.map((i) => ({ name: i.item_name, quantity: i.quantity, price: i.unit_price })),
            total: updatedOrder.total,
          };
        } else {
          response = "You don't have an active order yet.";
        }
      } else {
        response = `I couldn't find "${itemName}" in your order.`;
      }
      break;
    }

    case "update_quantity": {
      const itemName = action.item_name || "";
      const quantity = action.quantity || 1;
      const matches = findItemMatches(itemName, searchMenuItems);
      if (matches.length > 0) {
        const updatedOrder = orderService.updateItemQuantity(state.sessionId, matches[0].id, quantity);
        if (updatedOrder) {
          response = `Updated **${matches[0].name}** to ${quantity}x in your order.\n\n**Current total: $${updatedOrder.total.toFixed(2)}**`;
          orderUpdate = {
            action: "update_quantity",
            items: updatedOrder.items.map((i) => ({ name: i.item_name, quantity: i.quantity, price: i.unit_price })),
            total: updatedOrder.total,
          };
        } else {
          response = "You don't have an active order yet.";
        }
      } else {
        response = `I couldn't find "${itemName}" on our menu.`;
      }
      break;
    }

    case "view_order": {
      const order = orderService.getOrderWithItems(state.sessionId);
      if (order && order.items.length > 0) {
        const itemsList = order.items
          .map((i) => `- ${i.item_name} x${i.quantity} — $${(i.unit_price * i.quantity).toFixed(2)}${i.special_instructions ? ` (${i.special_instructions})` : ""}`)
          .join("\n");
        response = `Here's your current order:\n\n${itemsList}\n\n**Total: $${order.total.toFixed(2)}**\n\nWould you like to add anything else or confirm your order?`;
        orderUpdate = {
          action: "view_order",
          items: order.items.map((i) => ({ name: i.item_name, quantity: i.quantity, price: i.unit_price })),
          total: order.total,
        };
      } else {
        response = "Your order is empty! Would you like to browse our menu or get a recommendation?";
      }
      break;
    }

    case "confirm_order": {
      const confirmedOrder = orderService.confirmOrder(state.sessionId);
      if (confirmedOrder && confirmedOrder.items.length > 0) {
        const itemsList = confirmedOrder.items
          .map((i) => `- ${i.item_name} x${i.quantity} — $${(i.unit_price * i.quantity).toFixed(2)}`)
          .join("\n");
        response = `Your order has been confirmed! 🎉\n\n${itemsList}\n\n**Total: $${confirmedOrder.total.toFixed(2)}**\n\nThank you for your order! It's being prepared now.`;
        orderUpdate = {
          action: "confirm_order",
          items: confirmedOrder.items.map((i) => ({ name: i.item_name, quantity: i.quantity, price: i.unit_price })),
          total: confirmedOrder.total,
          status: "confirmed",
        };
      } else {
        response = "You don't have any items to confirm. Add some items first!";
      }
      break;
    }

    case "cancel_order": {
      const cancelledOrder = orderService.cancelOrder(state.sessionId);
      if (cancelledOrder) {
        response = "Your order has been cancelled. Let me know if you'd like to start a new one!";
        orderUpdate = { action: "cancel_order", status: "cancelled" };
      } else {
        response = "You don't have an active order to cancel.";
      }
      break;
    }

    default:
      response = "I'm not sure what you'd like to do with your order. You can say things like 'Add a Margherita Pizza', 'Show my order', or 'Confirm my order'.";
  }

  return {
    response,
    orderUpdate,
    messages: [
      { role: "user", content: state.userMessage },
      { role: "assistant", content: response },
    ],
  };
}
