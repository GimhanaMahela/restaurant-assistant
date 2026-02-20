import { z } from "zod";

export const MenuQuerySchema = z.object({
  category: z.string().max(64).optional(),
});

export type MenuQuery = z.infer<typeof MenuQuerySchema>;
