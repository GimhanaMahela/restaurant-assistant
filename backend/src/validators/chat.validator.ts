import { z } from "zod";

export const ChatRequestSchema = z.object({
  message: z
    .string()
    .min(1, "message cannot be empty")
    .max(2000, "message must be 2000 characters or fewer"),
  session_id: z
    .string()
    .min(1, "session_id cannot be empty")
    .max(128, "session_id must be 128 characters or fewer"),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;
