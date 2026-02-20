import { z } from "zod";

export const OrderQuerySchema = z.object({
  session_id: z
    .string()
    .min(1, "session_id cannot be empty")
    .max(128, "session_id must be 128 characters or fewer"),
});

export type OrderQuery = z.infer<typeof OrderQuerySchema>;
