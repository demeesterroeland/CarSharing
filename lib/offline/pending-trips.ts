import { calcTripAmount } from "@/lib/formulas";
import { fullNameOf } from "@/lib/person-utils";
import type { Car, CarState, Person, Trip, TripInput } from "@/types";
import type { QueuedMutation } from "./outbox";

/** A waiting trip has no id from the server yet: its id is minus the id of its queue item. */
export function isPendingId(id: number): boolean {
  return id < 0;
}

/** The new trips in the queue, as rows for the lists. */
export function pendingTrips(
  items: QueuedMutation[],
  cars: Car[] = [],
  people: Person[] = []
): Trip[] {
  return items
    .filter((item) => item.resource === "trips" && item.method === "POST")
    .map((item) => {
      const input = item.body as TripInput;
      const car = cars.find((c) => c.id === input.car_id);
      const person = people.find((p) => p.id === input.person_id);
      const km = input.end_odometer - input.start_odometer;
      return {
        id: -item.id,
        client_id: item.client_id ?? null,
        person_id: input.person_id,
        car_id: input.car_id,
        date: input.date,
        start_odometer: input.start_odometer,
        end_odometer: input.end_odometer,
        km,
        amount: car
          ? calcTripAmount(km, car.price_per_km, person?.discount ?? 0, person?.discount_long ?? 0)
          : 0,
        location: input.location ?? null,
        gps_coords: input.gps_coords ?? null,
        parking: input.parking ?? null,
        updated_at: new Date(item.queued_at).toISOString(),
        person_name: person && fullNameOf(person),
        car_short: car?.short,
      };
    });
}

/** The saved trips plus the waiting ones, in the order the server uses. */
export function mergePendingTrips(saved: Trip[], pending: Trip[]): Trip[] {
  // Sent, but its answer got lost: the server already has it while it is still in the queue.
  const known = new Set(saved.map((t) => t.client_id).filter(Boolean));
  const waiting = pending.filter((t) => !t.client_id || !known.has(t.client_id));
  if (waiting.length === 0) return saved;
  return [...waiting, ...saved].sort(
    (a, b) => b.date.localeCompare(a.date) || b.start_odometer - a.start_odometer
  );
}

/**
 * The car's state including trips the server did not count. A reading only goes up, so the
 * highest one is the latest. `state` is undefined while it is unknown.
 */
export function withLocalTrips(
  state: CarState | null | undefined,
  trips: Trip[],
  carId: number,
  onOrBefore?: string
): CarState | null | undefined {
  let latest = state;
  for (const trip of trips) {
    if (trip.car_id !== carId || (onOrBefore && trip.date > onOrBefore)) continue;
    if (latest?.odometer == null || trip.end_odometer > latest.odometer) {
      latest = { odometer: trip.end_odometer, location: trip.location, source: "trip" };
    }
  }
  return latest;
}
