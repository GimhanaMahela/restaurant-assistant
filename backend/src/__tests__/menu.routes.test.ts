import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../index.js";

describe("GET /api/v1/menu", () => {
  it("returns 200 with items and categories", async () => {
    const res = await request(app).get("/api/v1/menu");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("items");
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body).toHaveProperty("categories");
    expect(Array.isArray(res.body.categories)).toBe(true);
  });

  it("returns 200 with filtered items when category is provided", async () => {
    const res = await request(app).get("/api/v1/menu?category=appetizer");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("items");
    expect(Array.isArray(res.body.items)).toBe(true);
    // Every returned item should be in the requested category
    for (const item of res.body.items) {
      expect(item.category).toBe("appetizer");
    }
  });

  it("returns 200 with empty items for a non-existent category", async () => {
    const res = await request(app).get("/api/v1/menu?category=nonexistent_xyz");
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(0);
  });
});

describe("GET /api/v1/menu/categories", () => {
  it("returns 200 with a categories array", async () => {
    const res = await request(app).get("/api/v1/menu/categories");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("categories");
    expect(Array.isArray(res.body.categories)).toBe(true);
  });
});
