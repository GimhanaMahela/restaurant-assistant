import { db } from "../config/database.js";
import type { Order, OrderItem, OrderWithItems } from "../models/order.model.js";
import type { MenuItem } from "../models/menu.model.js";

export function getOrCreateActiveOrder(sessionId: string): Order {
  let order = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(sessionId) as Order | undefined;

  if (!order) {
    const result = db.prepare(
      "INSERT INTO orders (session_id, status, total) VALUES (?, 'active', 0.0)"
    ).run(sessionId);
    order = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(result.lastInsertRowid)) as Order;
  }

  return order;
}

export function getOrderWithItems(sessionId: string): OrderWithItems | null {
  const order = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(sessionId) as Order | undefined;

  if (!order) return null;

  const items = db.prepare(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY created_at"
  ).all(order.id) as OrderItem[];

  return { ...order, items };
}

export function addItemToOrder(
  sessionId: string,
  menuItemId: number,
  quantity: number = 1,
  specialInstructions: string = ""
): OrderWithItems {
  const order = getOrCreateActiveOrder(sessionId);
  const menuItem = db.prepare("SELECT * FROM menu_items WHERE id = ?").get(menuItemId) as MenuItem;

  if (!menuItem) {
    throw new Error(`Menu item with id ${menuItemId} not found`);
  }

  // Check if item already exists in order
  const existingItem = db.prepare(
    "SELECT * FROM order_items WHERE order_id = ? AND menu_item_id = ?"
  ).get(order.id, menuItemId) as OrderItem | undefined;

  if (existingItem) {
    db.prepare(
      "UPDATE order_items SET quantity = quantity + ?, special_instructions = ? WHERE id = ?"
    ).run(quantity, specialInstructions || existingItem.special_instructions, existingItem.id);
  } else {
    db.prepare(
      "INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, unit_price, special_instructions) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(order.id, menuItemId, menuItem.name, quantity, menuItem.price, specialInstructions);
  }

  recalculateTotal(order.id);
  return getOrderWithItems(sessionId)!;
}

export function removeItemFromOrder(sessionId: string, menuItemId: number): OrderWithItems | null {
  const order = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(sessionId) as Order | undefined;

  if (!order) return null;

  db.prepare("DELETE FROM order_items WHERE order_id = ? AND menu_item_id = ?").run(order.id, menuItemId);
  recalculateTotal(order.id);
  return getOrderWithItems(sessionId);
}

export function updateItemQuantity(
  sessionId: string,
  menuItemId: number,
  quantity: number
): OrderWithItems | null {
  const order = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(sessionId) as Order | undefined;

  if (!order) return null;

  if (quantity <= 0) {
    return removeItemFromOrder(sessionId, menuItemId);
  }

  db.prepare(
    "UPDATE order_items SET quantity = ? WHERE order_id = ? AND menu_item_id = ?"
  ).run(quantity, order.id, menuItemId);

  recalculateTotal(order.id);
  return getOrderWithItems(sessionId);
}

export function confirmOrder(sessionId: string): OrderWithItems | null {
  const order = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(sessionId) as Order | undefined;

  if (!order) return null;

  db.prepare(
    "UPDATE orders SET status = 'confirmed', updated_at = datetime('now') WHERE id = ?"
  ).run(order.id);

  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id) as OrderItem[];
  const updatedOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id) as Order;
  return { ...updatedOrder, items };
}

export function cancelOrder(sessionId: string): OrderWithItems | null {
  const order = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1"
  ).get(sessionId) as Order | undefined;

  if (!order) return null;

  db.prepare(
    "UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?"
  ).run(order.id);

  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id) as OrderItem[];
  const updatedOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id) as Order;
  return { ...updatedOrder, items };
}

export function getOrderHistory(sessionId: string): OrderWithItems[] {
  const orders = db.prepare(
    "SELECT * FROM orders WHERE session_id = ? ORDER BY created_at DESC"
  ).all(sessionId) as Order[];

  return orders.map((order) => {
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id) as OrderItem[];
    return { ...order, items };
  });
}

function recalculateTotal(orderId: number): void {
  const result = db.prepare(
    "SELECT COALESCE(SUM(quantity * unit_price), 0) as total FROM order_items WHERE order_id = ?"
  ).get(orderId) as { total: number };

  db.prepare(
    "UPDATE orders SET total = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(result.total, orderId);
}
