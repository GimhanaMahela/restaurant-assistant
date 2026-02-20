import { describe, it, expect, vi } from "vitest";
import request from "supertest";

// Mock the LangGraph pipeline so tests don't call the real LLM
vi.mock("../graph/graph.js", () => ({
  restaurantGraph: {
    invoke: vi.fn().mockResolvedValue({
      response: "Hello! How can I help you today?",
      intent: "general",
      orderUpdate: null,
    }),
    stream: vi.fn().mockImplementation(async function* () {
      yield { general_response: { response: "Streaming response", messages: [] } };
    }),
  },
}));

import app from "../index.js";

describe("POST /api/v1/chat — Zod validation", () => {
  it("returns 400 when body is empty", async () => {
    const res = await request(app)
      .post("/api/v1/chat")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Validation error");
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it("returns 400 when message is missing", async () => {
    const res = await request(app)
      .post("/api/v1/chat")
      .send({ session_id: "test_session_001" });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d: { field: string }) => d.field === "message")).toBe(true);
  });

  it("returns 400 when session_id is missing", async () => {
    const res = await request(app)
      .post("/api/v1/chat")
      .send({ message: "Hello" });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d: { field: string }) => d.field === "session_id")).toBe(true);
  });

  it("returns 400 when message is empty string", async () => {
    const res = await request(app)
      .post("/api/v1/chat")
      .send({ message: "", session_id: "test_session_001" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Validation error");
  });

  it("returns 400 when message exceeds 2000 characters", async () => {
    const res = await request(app)
      .post("/api/v1/chat")
      .send({ message: "a".repeat(2001), session_id: "test_session_001" });

    expect(res.status).toBe(400);
  });

  it("returns 200 with response for a valid request", async () => {
    const res = await request(app)
      .post("/api/v1/chat")
      .send({ message: "Hello!", session_id: "test_session_001" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("response");
    expect(res.body).toHaveProperty("intent");
  });
});
