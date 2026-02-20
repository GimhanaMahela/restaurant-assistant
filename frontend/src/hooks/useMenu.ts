import { useState, useEffect, useCallback } from "react";
import type { MenuItem } from "../types/menu.types";
import { getMenuItems } from "../api/menu.api";

export function useMenu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMenu = useCallback(async (category?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMenuItems(category === "all" ? undefined : category);
      setItems(data.items);
      if (data.categories) {
        setCategories(data.categories);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const filterByCategory = useCallback((category: string) => {
    setSelectedCategory(category);
    fetchMenu(category);
  }, [fetchMenu]);

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  // Category filter (server-side via API) → tag filter (client-side)
  const categoryFiltered =
    selectedCategory === "all"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  const filteredItems =
    selectedTags.length === 0
      ? categoryFiltered
      : categoryFiltered.filter((item) => {
          const tags: string[] = JSON.parse(item.dietary_tags || "[]");
          return selectedTags.every((t) => tags.includes(t));
        });

  return {
    items: filteredItems,
    allItems: items,
    categories,
    selectedCategory,
    filterByCategory,
    selectedTags,
    toggleTag,
    isLoading,
    error,
    refresh: fetchMenu,
  };
}
