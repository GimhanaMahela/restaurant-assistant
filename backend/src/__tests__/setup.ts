import { vi } from "vitest";

// pdf-parse executes a file read at import time — mock it globally
vi.mock("pdf-parse", () => ({
  default: vi.fn().mockResolvedValue({ text: "", numpages: 0, info: {} }),
}));

// Mock the ChromaDB vector store to avoid needing a running instance in tests
vi.mock("../services/vectorstore.service.js", () => ({
  ingestDocuments: vi.fn().mockResolvedValue(undefined),
  similaritySearch: vi.fn().mockResolvedValue([]),
}));
