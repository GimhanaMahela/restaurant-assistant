export interface Order {
  id: number;
  session_id: string;
  status: "active" | "confirmed" | "cancelled";
  total: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  item_name: string;
  quantity: number;
  unit_price: number;
  special_instructions: string;
  created_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface OrderAction {
  action: "add_item" | "remove_item" | "update_quantity" | "view_order" | "confirm_order" | "cancel_order";
  item_name?: string;
  quantity?: number;
  special_instructions?: string;
}
