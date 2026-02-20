import type { Order } from "../types/order.types";
import { apiGet } from "./client";

export function getOrder(sessionId: string): Promise<{ order: Order | null }> {
  return apiGet<{ order: Order | null }>(`/orders?session_id=${encodeURIComponent(sessionId)}`);
}

export function getOrderHistory(sessionId: string): Promise<{ orders: Order[] }> {
  return apiGet<{ orders: Order[] }>(`/orders/history?session_id=${encodeURIComponent(sessionId)}`);
}
