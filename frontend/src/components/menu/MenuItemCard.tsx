import type { MenuItem } from "../../types/menu.types";
import { ShoppingCart } from "lucide-react";

interface MenuItemCardProps {
  item: MenuItem;
  onAddToOrder: (itemName: string) => void;
}

export function MenuItemCard({ item, onAddToOrder }: MenuItemCardProps) {
  const tags: string[] = JSON.parse(item.dietary_tags || "[]");

  return (
    <div className="menu-item-card">
      <div className="menu-item-header">
        <h3>{item.name}</h3>
        <span className="menu-item-price">${item.price.toFixed(2)}</span>
      </div>
      <p className="menu-item-description">{item.description}</p>
      {tags.length > 0 && (
        <div className="menu-item-tags">
          {tags.map((tag) => (
            <span key={tag} className={`tag tag-${tag}`}>
              {tag}
            </span>
          ))}
        </div>
      )}
      <button
        className="menu-item-add-btn"
        onClick={() => onAddToOrder(item.name)}
      >
        <ShoppingCart size={14} />
        Add to Order
      </button>
    </div>
  );
}
