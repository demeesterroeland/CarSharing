import type { Car, Person, Trip } from "@/types";
import { describe, expect, it } from "vitest";
import type { QueuedMutation } from "./outbox";
import { mergePendingTrips, pendingTrips, withLocalTrips } from "./pending-trips";

const item = (id: number, over: Partial<QueuedMutation> = {}, body = {}): QueuedMutation => ({
  id,
  url: "/api/trips",
  method: "POST",
  resource: "trips",
  client_id: `c-${id}`,
  body: {
    person_id: 1,
    car_id: 2,
    date: "2026-05-02",
    start_odometer: 100,
    end_odometer: 150,
    ...body,
  },
  queued_at: 0,
  attempts: 0,
  ...over,
});
const saved = (id: number, over: Partial<Trip> = {}) =>
  ({
    id,
    client_id: null,
    car_id: 2,
    date: "2026-05-01",
    start_odometer: 50,
    end_odometer: 100,
    location: null,
    ...over,
  }) as Trip;

describe("pendingTrips", () => {
  it("shows a queued trip like a saved one, with a negative id", () => {
    const cars = [{ id: 2, short: "JF", price_per_km: 0.2 } as Car];
    const people = [{ id: 1, first_name: "Test", discount: 0.5, discount_long: 0 } as Person];
    const [trip] = pendingTrips([item(7)], cars, people);
    expect(trip).toMatchObject({ id: -7, client_id: "c-7", km: 50, car_short: "JF" });
    expect(trip.amount).toBeCloseTo(5);
    expect(trip.person_name).toContain("Test");
  });

  it("leaves out changed and deleted trips and other kinds of entries", () => {
    const items = [
      item(1, { method: "PUT" }),
      item(2, { method: "DELETE", body: null }),
      item(3, { resource: "expenses" }),
    ];
    expect(pendingTrips(items)).toEqual([]);
  });
});

describe("mergePendingTrips", () => {
  it("puts waiting trips in the server's order: date, then start reading", () => {
    const pending = pendingTrips([
      item(1),
      item(2, {}, { start_odometer: 150, end_odometer: 180 }),
      item(3, {}, { date: "2026-04-01" }),
    ]);
    expect(mergePendingTrips([saved(9)], pending).map((t) => t.id)).toEqual([-2, -1, 9, -3]);
  });

  it("shows a trip once when the server has it while it is still queued", () => {
    const rows = mergePendingTrips([saved(9, { client_id: "c-1" })], pendingTrips([item(1)]));
    expect(rows.map((t) => t.id)).toEqual([9]);
  });
});

describe("withLocalTrips", () => {
  const state = { odometer: 100, location: "x", source: "fuel" as const };
  it("continues from a waiting trip of the same car", () => {
    expect(withLocalTrips(state, pendingTrips([item(1)]), 2)?.odometer).toBe(150);
  });
  it("ignores another car, a later date and a lower reading", () => {
    const pending = pendingTrips([item(1)]);
    expect(withLocalTrips(state, pending, 3)).toBe(state);
    expect(withLocalTrips(state, pending, 2, "2026-05-01")).toBe(state);
    expect(withLocalTrips({ ...state, odometer: 400 }, pending, 2)?.odometer).toBe(400);
  });
  it("uses the known trips when the car's state is unknown", () => {
    expect(withLocalTrips(undefined, [saved(9)], 2)?.odometer).toBe(100);
    expect(withLocalTrips(undefined, [], 2)).toBeUndefined();
    expect(withLocalTrips(null, [], 2)).toBeNull();
  });
});
