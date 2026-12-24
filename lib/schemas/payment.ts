import { z } from "zod";
import { dateSchema } from "./date";

export const paymentSchema = z.object({
  person_id: z.number().int().positive(),
  date: dateSchema,
  amount: z.number().refine((n) => n !== 0),
  note: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
});
