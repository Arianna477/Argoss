import { z } from "zod";
export const content = z.strictObject({
  title: z.string().trim().min(2).max(90),
  description: z.string().trim().min(2).max(500),
});
export const product = content.extend({
  cents: z.number().int().positive().max(100000000),
});
