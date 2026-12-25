import { z } from "zod";

/** A real calendar date, `YYYY-MM-DD`: the settlement year is read from it. */
export const dateSchema = z.iso.date();
