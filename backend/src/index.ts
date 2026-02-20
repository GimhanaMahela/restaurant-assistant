import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "./config/env.js";
import { db } from "./config/database.js";
import "./config/database.js"; // Initialize database on import
import chatRoutes from "./routes/chat.routes.js";
import menuRoutes from "./routes/menu.routes.js";
import orderRoutes from "./routes/order.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { logger, httpLogger } from "./utils/logger.js";

const app = express();

// Security headers
app.use(helmet());

// HTTP request logging
app.use(httpLogger);

// CORS
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
  credentials: true,
}));

app.use(express.json());

// Rate limiter — chat endpoint only (30 requests / minute)
const chatLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a moment before sending another message." },
});

// Routes (v1)
app.use("/api/v1/chat", chatLimiter, chatRoutes);
app.use("/api/v1/menu", menuRoutes);
app.use("/api/v1/orders", orderRoutes);

// Health check
app.get("/api/v1/health", async (_req, res) => {
  const checks = { db: false, chromadb: false, llm_key: false };

  try {
    db.prepare("SELECT 1").get();
    checks.db = true;
  } catch {
    logger.warn("Health check: DB unavailable");
  }

  try {
    const response = await fetch(config.CHROMA_URL);
    checks.chromadb = response.ok || response.status < 500;
  } catch {
    logger.warn("Health check: ChromaDB unavailable");
  }

  checks.llm_key = config.GOOGLE_API_KEY.length > 0;

  const healthy = Object.values(checks).every(Boolean);
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    checks,
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use(errorHandler);

app.listen(config.PORT, () => {
  logger.info(`Restaurant Assistant Backend started on http://localhost:${config.PORT}`);
  logger.info(`Health check: http://localhost:${config.PORT}/api/v1/health`);
  logger.info("API endpoints: POST /api/v1/chat | GET /api/v1/menu | GET /api/v1/orders");
});

export default app;
