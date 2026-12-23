// lib/__tests__/queries_car_state.test.ts
import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";
import { runMigrations } from "../db/migrate";
import { getLastCarState } from "../queries/car-state";

function makeDb() {
  const db = new Database(":memory:");
  db.pragma("foreign_keys = ON");
  runMigrations(db);
  db.exec(`INSERT INTO people (id, first_name, last_name, active) VALUES (1, 'Alice', 'Owner', 1)`);
  db.exec(
    `INSERT INTO cars (id, short, name, price_per_km, owner_person_id, owner_from, active) VALUES (1, 'CA', 'Car A', 0.2, 1, '2020-01-01', 1), (2, 'CB', 'Car B', 0.2, 1, '2020-01-01', 1)`
  );
  return db;
}

function trip(db: Database.Database, date: string, end: number, car = 1) {
  db.prepare(
    `INSERT INTO trips (person_id, car_id, date, start_odometer, end_odometer, km, amount, location)
     VALUES (1, ?, ?, ?, ?, ?, 0, ?)`
  ).run(car, date, end - 10, end, 10, `at ${end}`);
}

function fuel(db: Database.Database, date: string, odometer: number | null, car = 1) {
  db.prepare(
    `INSERT INTO fuel_fillups (person_id, car_id, date, amount, liters, price_per_liter, odometer, location)
     VALUES (1, ?, ?, 50, 40, 1.25, ?, 'pump')`
  ).run(car, date, odometer);
}

describe("getLastCarState", () => {
  it("is null for a car without history", () => {
    expect(getLastCarState(makeDb(), 1)).toBeNull();
  });

  it("returns the latest reading when no date is given", () => {
    const db = makeDb();
    trip(db, "2026-01-10", 1000);
    trip(db, "2026-03-10", 1300);
    expect(getLastCarState(db, 1)?.odometer).toBe(1300);
  });

  it("returns the last reading on or before a date", () => {
    const db = makeDb();
    trip(db, "2026-01-10", 1000);
    trip(db, "2026-02-10", 1200);
    trip(db, "2026-03-10", 1300);
    expect(getLastCarState(db, 1, "2026-02-10")?.odometer).toBe(1200);
    expect(getLastCarState(db, 1, "2026-02-28")?.odometer).toBe(1200);
    expect(getLastCarState(db, 1, "2026-01-09")).toBeNull();
  });

  it("also counts fuel fill-ups, and ignores one without an odometer", () => {
    const db = makeDb();
    trip(db, "2026-01-10", 1000);
    fuel(db, "2026-01-20", 1100);
    fuel(db, "2026-01-25", null);
    expect(getLastCarState(db, 1, "2026-01-30")).toMatchObject({ odometer: 1100, source: "fuel" });
  });

  it("keeps the ordering of one day: a trip after a fill-up, then the highest id", () => {
    const db = makeDb();
    fuel(db, "2026-02-01", 1500);
    trip(db, "2026-02-01", 1400);
    expect(getLastCarState(db, 1, "2026-02-01")).toMatchObject({ odometer: 1400, source: "trip" });
    trip(db, "2026-02-01", 1450);
    expect(getLastCarState(db, 1, "2026-02-01")?.odometer).toBe(1450);
    expect(getLastCarState(db, 1)?.odometer).toBe(1450);
  });

  it("does not mix cars", () => {
    const db = makeDb();
    trip(db, "2026-01-10", 1000, 1);
    trip(db, "2026-01-11", 50, 2);
    expect(getLastCarState(db, 2, "2026-01-31")?.odometer).toBe(50);
  });
});
