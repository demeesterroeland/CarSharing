import { describe, expect, it } from "vitest";
import { newTripSchema, tripSchema } from "../schemas/trip";

const base = { person_id: 1, car_id: 2, date: "2026-01-15" };

describe("newTripSchema", () => {
  it("accepts an end above start", () => {
    expect(
      newTripSchema.safeParse({ ...base, start_odometer: 100, end_odometer: 101 }).success
    ).toBe(true);
  });

  it.each([
    [100, 100],
    [100, 99],
    [0, 0],
  ])("rejects start %i with end %i", (start, end) => {
    const r = newTripSchema.safeParse({ ...base, start_odometer: start, end_odometer: end });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].path).toEqual(["end_odometer"]);
  });
});

describe("tripSchema", () => {
  it("checks no order: an edit that moves no reading must still pass", () => {
    expect(tripSchema.safeParse({ ...base, start_odometer: 100, end_odometer: 100 }).success).toBe(
      true
    );
  });
});
