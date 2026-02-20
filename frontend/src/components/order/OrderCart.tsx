import type { Order } from "../../types/order.types";
import { ShoppingBag } from "lucide-react";

interface OrderCartProps {
  order: Order | null;
  isLoading: boolean;
  onChatAction: (message: string) => void;
}

export function OrderCart({ order, isLoading, onChatAction }: OrderCartProps) {
  if (isLoading) {
    return (
      <div className="order-cart">
        <div className="order-cart-header">
          <ShoppingBag size={18} />
          <h3>Your Order</h3>
        </div>
        <p className="order-loading">Loading...</p>
      </div>
    );
  }

  const hasItems = order && order.items && order.items.length > 0;

  return (
    <div className="order-cart">
      <div className="order-cart-header">
        <ShoppingBag size={18} />
        <h3>Your Order</h3>
        {order && <span className={`order-status status-${order.status}`}>{order.status}</span>}
      </div>

      {!hasItems ? (
        <p className="order-empty">Your order is empty. Start by chatting or browsing the menu!</p>
      ) : (
        <>
          <div className="order-items-list">
            {order!.items.map((item) => (
              <div key={item.id} className="order-item-row">
                <div className="order-item-info">
                  <span className="order-item-name">{item.item_name}</span>
                  <span className="order-item-qty">x{item.quantity}</span>
                </div>
                <span className="order-item-price">
                  ${(item.unit_price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="order-total">
            <span>Total</span>
            <span className="order-total-price">${order!.total.toFixed(2)}</span>
          </div>

          {order!.status === "active" && (
            <div className="order-actions">
              <button
                className="btn-confirm-order"
                onClick={() => onChatAction("Confirm my order")}
              >
                Confirm Order
              </button>
              <button
                className="btn-cancel-order"
                onClick={() => onChatAction("Cancel my order")}
              >
                Cancel
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
