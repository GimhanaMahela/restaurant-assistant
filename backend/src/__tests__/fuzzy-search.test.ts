import { describe, it, expect, vi } from "vitest";
import { findItemMatches } from "../utils/fuzzy-search.js";
import type { MenuItem } from "../models/menu.model.js";

const makeItem = (id: number, name: string): MenuItem => ({
  id,
  name,
  description: "",
  price: 10.0,
  category: "main",
  dietary_tags: "[]",
  available: 1,
  created_at: new Date().toISOString(),
});

const pizza = makeItem(1, "Margherita Pizza");
const salad = makeItem(2, "Caesar Salad");
const spicyChicken = makeItem(3, "Spicy Chicken Wings");
const chickenSoup = makeItem(4, "Chicken Soup");

describe("findItemMatches", () => {
  it("returns results when the full phrase matches", () => {
    const searchFn = vi.fn().mockReturnValue([pizza]);
    const result = findItemMatches("Margherita Pizza", searchFn);
    expect(result).toEqual([pizza]);
    expect(searchFn).toHaveBeenCalledWith("Margherita Pizza");
  });

  it("falls back to single-word search when full phrase yields no results", () => {
    const searchFn = vi
      .fn()
      .mockReturnValueOnce([]) // full phrase: no match
      .mockReturnValueOnce([pizza]); // word "Margherita": match

    const result = findItemMatches("Margherita", searchFn);
    expect(result).toEqual([pizza]);
  });

  it("tries each word in turn and stops at first match", () => {
    // "spicy" hits, so "chicken" should never be called
    const searchFn = vi
      .fn()
      .mockReturnValueOnce([]) // full phrase: no match
      .mockReturnValueOnce([spicyChicken]); // "spicy": match

    const result = findItemMatches("spicy chicken", searchFn);
    expect(result).toEqual([spicyChicken]);
    expect(searchFn).toHaveBeenCalledTimes(2);
  });

  it("skips words with 2 or fewer characters", () => {
    // "is" (2 chars) should be skipped, "good" should be tried
    const searchFn = vi
      .fn()
      .mockReturnValueOnce([]) // full phrase: no match
      .mockReturnValueOnce([salad]); // "good": match

    const result = findItemMatches("is good", searchFn);
    // "is" skipped, "good" tried
    expect(searchFn).toHaveBeenNthCalledWith(2, "good");
    expect(result).toEqual([salad]);
  });

  it("returns empty array when no word produces a match", () => {
    const searchFn = vi.fn().mockReturnValue([]);
    const result = findItemMatches("XYZ unknown dish", searchFn);
    expect(result).toEqual([]);
  });

  it("returns the full match list when multiple items match", () => {
    const searchFn = vi.fn().mockReturnValue([spicyChicken, chickenSoup]);
    const result = findItemMatches("Chicken", searchFn);
    expect(result).toHaveLength(2);
    expect(result).toContain(spicyChicken);
    expect(result).toContain(chickenSoup);
  });

  it("does not attempt word fallback when full phrase already matches", () => {
    const searchFn = vi.fn().mockReturnValue([pizza]);
    findItemMatches("Margherita Pizza", searchFn);
    // searchFn should be called exactly once with the full phrase
    expect(searchFn).toHaveBeenCalledTimes(1);
  });

  it("handles a single-word query that immediately matches", () => {
    const searchFn = vi.fn().mockReturnValue([salad]);
    const result = findItemMatches("salad", searchFn);
    expect(result).toEqual([salad]);
    expect(searchFn).toHaveBeenCalledTimes(1);
  });
});
