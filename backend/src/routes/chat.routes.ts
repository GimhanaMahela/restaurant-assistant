import { Router, type Request, type Response } from "express";
import { restaurantGraph } from "../graph/graph.js";
import { validateBody } from "../middleware/validate.js";
import { ChatRequestSchema } from "../validators/chat.validator.js";
import { saveMessage, getConversationHistory } from "../services/message.service.js";
import { logger } from "../utils/logger.js";

const router = Router();

router.post("/", validateBody(ChatRequestSchema), async (req: Request, res: Response) => {
  try {
    const { message, session_id } = req.body as { message: string; session_id: string };

    // Persist user message before processing
    saveMessage(session_id, "user", message);

    // Load conversation history to give the graph full context
    const history = getConversationHistory(session_id, 10);

    const acceptHeader = req.headers.accept || "";

    if (acceptHeader.includes("text/event-stream")) {
      // SSE streaming response
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let assistantResponse = "";

      try {
        const stream = await restaurantGraph.stream(
          {
            userMessage: message,
            sessionId: session_id,
            messages: history,
          },
          { streamMode: "updates" }
        );

        for await (const chunk of stream) {
          // Capture the assistant response from whichever node produces it
          const nodeOutput = Object.values(chunk)[0] as Record<string, unknown> | undefined;
          if (nodeOutput && typeof nodeOutput.response === "string") {
            assistantResponse = nodeOutput.response;
          }
          res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }

        res.write(`data: [DONE]\n\n`);
        res.end();

        // Persist assistant response after stream completes
        if (assistantResponse) {
          saveMessage(session_id, "assistant", assistantResponse);
        }
      } catch (streamError) {
        logger.error({ err: streamError }, "SSE stream error");
        res.write(`data: ${JSON.stringify({ error: (streamError as Error).message })}\n\n`);
        res.end();
      }
    } else {
      // Standard JSON response
      const result = await restaurantGraph.invoke({
        userMessage: message,
        sessionId: session_id,
        messages: history,
      });

      // Persist assistant response
      if (result.response) {
        saveMessage(session_id, "assistant", result.response);
      }

      res.json({
        response: result.response,
        intent: result.intent,
        order_update: result.orderUpdate || null,
      });
    }
  } catch (error) {
    logger.error({ err: error }, "Chat error");
    res.status(500).json({
      error: "Failed to process message",
      message: (error as Error).message,
    });
  }
});

export default router;
