import { badRequest, json, readId } from "@/lib/api";
import { getDb } from "@/lib/db";
import { getLastCarState } from "@/lib/queries/car-state";

function validDate(value: string): boolean {
  const d = new Date(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(+d) && d.toISOString().startsWith(value)
  );
}

export const GET = json(async (req, ctx) => {
  const carId = await readId(ctx);
  // Optional: the last reading on or before this date, for a trip in the past.
  const date = new URL(req.url).searchParams.get("date");
  if (date !== null && !validDate(date)) badRequest("Invalid date");
  return getLastCarState(getDb(), carId, date ?? undefined);
});
