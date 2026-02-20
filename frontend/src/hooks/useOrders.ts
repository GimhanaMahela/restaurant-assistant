import { useState, useEffect, useCallback } from "react";
import type { Order } from "../types/order.types";
import { getOrder, getOrderHistory } from "../api/order.api";

export function useOrders(sessionId: string) {
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshOrder = useCallback(async () => {
    if (!sessionId) return;
    setIsLoading(true);
    try {
      const { order } = await getOrder(sessionId);
      setCurrentOrder(order);
    } catch {
      // Order may not exist yet
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  const refreshHistory = useCallback(async () => {
    if (!sessionId) return;
    try {
      const { orders } = await getOrderHistory(sessionId);
      setOrderHistory(orders);
    } catch {
      // ignore
    }
  }, [sessionId]);

  useEffect(() => {
    refreshOrder();
  }, [refreshOrder]);

  return {
    currentOrder,
    orderHistory,
    isLoading,
    refreshOrder,
    refreshHistory,
  };
}
