import { db } from "../config/database.js";
import type { MenuItem, MenuItemCreate } from "../models/menu.model.js";

export function getAllMenuItems(): MenuItem[] {
  return db.prepare("SELECT * FROM menu_items WHERE available = 1 ORDER BY category, name").all() as MenuItem[];
}

export function getMenuItemsByCategory(category: string): MenuItem[] {
  return db.prepare("SELECT * FROM menu_items WHERE category = ? AND available = 1 ORDER BY name").all(category) as MenuItem[];
}

export function getMenuItemById(id: number): MenuItem | undefined {
  return db.prepare("SELECT * FROM menu_items WHERE id = ?").get(id) as MenuItem | undefined;
}

export function searchMenuItems(query: string): MenuItem[] {
  const pattern = `%${query}%`;
  return db.prepare(
    "SELECT * FROM menu_items WHERE available = 1 AND (name LIKE ? OR description LIKE ? OR dietary_tags LIKE ?) ORDER BY name"
  ).all(pattern, pattern, pattern) as MenuItem[];
}

export function createMenuItem(item: MenuItemCreate): MenuItem {
  const stmt = db.prepare(
    "INSERT INTO menu_items (name, description, price, category, dietary_tags, available) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const result = stmt.run(
    item.name,
    item.description,
    item.price,
    item.category,
    JSON.stringify(item.dietary_tags || []),
    item.available !== false ? 1 : 0
  );
  return getMenuItemById(Number(result.lastInsertRowid))!;
}

export function getMenuCategories(): string[] {
  const rows = db.prepare("SELECT DISTINCT category FROM menu_items WHERE available = 1 ORDER BY category").all() as { category: string }[];
  return rows.map((r) => r.category);
}
