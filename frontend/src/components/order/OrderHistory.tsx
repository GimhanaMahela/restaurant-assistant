import { useEffect } from "react";
import type { Order } from "../../types/order.types";
import { Clock } from "lucide-react";

interface OrderHistoryProps {
  orders: Order[];
  onRefresh: () => void;
}

export function OrderHistory({ orders, onRefresh }: OrderHistoryProps) {
  useEffect(() => {
    onRefresh();
  }, [onRefresh]);

  return (
    <div className="order-history">
      <div className="order-history-header">
        <Clock size={20} />
        <h2>Order History</h2>
      </div>

      {orders.length === 0 ? (
        <p className="order-history-empty">No orders yet. Start chatting to place your first order!</p>
      ) : (
        <div className="order-history-list">
          {orders.map((order) => (
            <div key={order.id} className="order-history-card">
              <div className="order-history-card-header">
                <span className="order-id">Order #{order.id}</span>
                <span className={`order-status status-${order.status}`}>{order.status}</span>
              </div>
              <div className="order-history-items">
                {order.items.map((item) => (
                  <div key={item.id} className="order-history-item">
                    <span>{item.item_name} x{item.quantity}</span>
                    <span>${(item.unit_price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="order-history-total">
                <span>Total: ${order.total.toFixed(2)}</span>
                <span className="order-date">
                  {new Date(order.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
