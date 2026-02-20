import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../index.js";

describe("GET /api/v1/health", () => {
  it("returns a JSON body with status and checks fields", async () => {
    const res = await request(app).get("/api/v1/health");

    // status is 200 (all checks pass) or 503 (some degraded) — both are valid
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty("status");
    expect(["ok", "degraded"]).toContain(res.body.status);
    expect(res.body).toHaveProperty("checks");
    expect(res.body.checks).toHaveProperty("db");
    expect(res.body.checks).toHaveProperty("chromadb");
    expect(res.body.checks).toHaveProperty("llm_key");
    expect(res.body).toHaveProperty("timestamp");
  });

  it("db check is true when SQLite is running", async () => {
    const res = await request(app).get("/api/v1/health");
    // SQLite is always available in tests (in-memory or file)
    expect(res.body.checks.db).toBe(true);
  });
});
