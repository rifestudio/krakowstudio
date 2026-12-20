import { z } from "zod";

export const PROJECT_TYPES = ["landing", "site", "bot", "platform"] as const;

export const leadSchema = z.object({
  type: z.enum(PROJECT_TYPES),
  contact: z
    .string()
    .trim()
    .regex(/^@?[a-zA-Z0-9_]{5,32}$/),
  desc: z.string().trim().min(10).max(2000),
  /** honeypot — must stay empty */
  company: z.string().max(0).optional(),
  locale: z.enum(["ru", "en"]).optional(),
});

export type Lead = z.infer<typeof leadSchema>;
