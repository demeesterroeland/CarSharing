// Pure helpers for the odometer fields of the trip form (#395), kept apart for testing.

/** Above this distance a trip needs a confirmation before it is saved. */
export const MAX_TRIP_KM = 1000;

/** The whole number in a form value, or null when it is empty or not a whole number. */
export function parseReading(value: unknown): number | null {
  if (typeof value === "string" && !/^\d+$/.test(value.trim())) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const reading = Number(value);
  return Number.isSafeInteger(reading) && reading >= 0 ? reading : null;
}

export function readingsOrdered(start: number, end: number): boolean {
  return end > start;
}

/**
 * Completes the last 1-3 digits a user typed in the end field to the first number
 * above start that ends in those digits: start 283153 and "163" give "283163",
 * start 283995 and "010" give "284010". Returns null when the value must stay as typed.
 *
 * Digits equal to the end of start are left alone: that is a 0 km trip, and
 * completing it would silently turn it into 1,000 km.
 */
export function completeEndDigits(typed: string, start: number | null): string | null {
  if (start === null || !/^\d{1,3}$/.test(typed)) return null;
  const value = Number(typed);
  if (value > start) return null; // already a full number
  const modulus = 10 ** typed.length;
  if (value === start % modulus) return null;
  let end = start - (start % modulus) + value;
  if (end <= start) end += modulus;
  return String(end);
}

export interface OdometerFields {
  start: string;
  end: string;
}

/**
 * The fields once the car's reading is known (null: the car has no history).
 * A suggestion follows the reading; a typed value stays, and end follows start
 * until the user typed an end.
 */
export function applyReading(
  current: OdometerFields,
  typed: { start: boolean; end: boolean },
  reading: number | null
): OdometerFields {
  const start = typed.start ? current.start : reading === null ? "" : String(reading);
  return { start, end: typed.end ? current.end : start };
}

/** Kilometres between the car's last reading and start; positive when some were not logged. */
export function odometerGap(start: string | number, reading: number | null): number | null {
  const value = parseReading(start);
  return value === null || reading === null ? null : value - reading;
}

/** Whether saving changes a reading: a new trip always does, an edit only when it moves one. */
export function isReadingChange(
  original: { start: number; end: number } | null,
  start: number,
  end: number
): boolean {
  return !original || original.start !== start || original.end !== end;
}
