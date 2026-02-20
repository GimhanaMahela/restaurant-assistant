export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  dietary_tags: string; // JSON array string e.g. '["vegetarian","gluten-free"]'
  available: number; // 1 = available, 0 = unavailable
  created_at: string;
}

export type MenuCategory = "appetizer" | "main" | "dessert" | "beverage" | "special";

export interface MenuItemCreate {
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  dietary_tags?: string[];
  available?: boolean;
}
