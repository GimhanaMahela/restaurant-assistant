import type { MenuItem } from "../models/menu.model.js";

/**
 * Finds menu items matching `itemName` using a two-tier fuzzy strategy:
 * 1. Full phrase search via `searchFn(itemName)`
 * 2. If no match, tries each word in `itemName` (words > 2 chars) and
 *    returns the first non-empty result.
 *
 * `searchFn` is injected so this function can be unit-tested without a DB.
 */
export function findItemMatches(
  itemName: string,
  searchFn: (query: string) => MenuItem[]
): MenuItem[] {
  let matches = searchFn(itemName);

  if (matches.length === 0) {
    const words = itemName.split(" ");
    for (const word of words) {
      if (word.length > 2) {
        matches = searchFn(word);
        if (matches.length > 0) break;
      }
    }
  }

  return matches;
}
