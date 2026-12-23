import type { CarState } from "@/types";
import type Database from "better-sqlite3";

interface Row {
  odometer: number | null;
  location: string | null;
  source: "trip" | "fuel";
  date: string;
  source_priority: number;
  id: number;
}

/** The car's latest reading; with `onOrBefore` (YYYY-MM-DD), the latest on or before that date. */
export function getLastCarState(
  db: Database.Database,
  carId: number,
  onOrBefore?: string
): CarState | null {
  const upTo = onOrBefore ?? null;
  const row = db
    .prepare(
      `
      SELECT odometer, location, source, date, source_priority, id FROM (
        SELECT end_odometer AS odometer, location, 'trip' AS source,
               date, 1 AS source_priority, id
        FROM trips
        WHERE car_id = ? AND (? IS NULL OR date <= ?)
        UNION ALL
        SELECT odometer, location, 'fuel' AS source,
               date, 0 AS source_priority, id
        FROM fuel_fillups
        WHERE car_id = ? AND (? IS NULL OR date <= ?) AND odometer IS NOT NULL
      )
      ORDER BY date DESC, source_priority DESC, id DESC
      LIMIT 1
      `
    )
    .get(carId, upTo, upTo, carId, upTo, upTo) as Row | undefined;

  if (!row) return null;
  return { odometer: row.odometer, location: row.location, source: row.source };
}
