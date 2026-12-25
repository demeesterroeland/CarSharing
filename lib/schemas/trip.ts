import { z } from "zod";
import { readingsOrdered } from "../odometer";
import { dateSchema } from "./date";

export const tripSchema = z.object({
  person_id: z.number().int().positive(),
  car_id: z.number().int().positive(),
  date: dateSchema,
  start_odometer: z.number().int().nonnegative(),
  end_odometer: z.number().int().nonnegative(),
  location: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  parking: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  gps_coords: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
});

/**
 * A new trip must have end above start. Editing keeps `tripSchema`: an old 0 km trip
 * stays editable, so the PUT route checks the order only when the edit moves a reading.
 */
export const newTripSchema = tripSchema.refine(
  (d) => readingsOrdered(d.start_odometer, d.end_odometer),
  { path: ["end_odometer"], message: "End odometer must be higher than start odometer" }
);
