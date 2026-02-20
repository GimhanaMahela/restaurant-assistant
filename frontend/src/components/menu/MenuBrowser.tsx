import { MenuItemCard } from "./MenuItemCard";
import type { MenuItem } from "../../types/menu.types";
import { UtensilsCrossed } from "lucide-react";

const DIETARY_TAGS = ["vegetarian", "vegan", "gluten-free", "spicy"] as const;

interface MenuBrowserProps {
  items: MenuItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  onAddToOrder: (itemName: string) => void;
  isLoading: boolean;
}

export function MenuBrowser({
  items,
  categories,
  selectedCategory,
  onSelectCategory,
  selectedTags,
  onToggleTag,
  onAddToOrder,
  isLoading,
}: MenuBrowserProps) {
  return (
    <div className="menu-browser">
      <div className="menu-browser-header">
        <UtensilsCrossed size={20} />
        <h2>Our Menu</h2>
      </div>

      <div className="menu-categories">
        <button
          className={`category-btn ${selectedCategory === "all" ? "active" : ""}`}
          onClick={() => onSelectCategory("all")}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`category-btn ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => onSelectCategory(cat)}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className="tag-filters">
        {DIETARY_TAGS.map((tag) => (
          <button
            key={tag}
            className={`tag-pill tag-pill-${tag} ${selectedTags.includes(tag) ? "active" : ""}`}
            onClick={() => onToggleTag(tag)}
            aria-pressed={selectedTags.includes(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="menu-loading">Loading menu...</div>
      ) : items.length === 0 ? (
        <div className="menu-empty">No items found. Try adjusting your filters.</div>
      ) : (
        <div className="menu-grid">
          {items.map((item) => (
            <MenuItemCard key={item.id} item={item} onAddToOrder={onAddToOrder} />
          ))}
        </div>
      )}
    </div>
  );
}
