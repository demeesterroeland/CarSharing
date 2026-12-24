import type { Reservation, ReservationInput } from "@/types";
import type Database from "better-sqlite3";
import { findIdByClientId } from "./client-id";

export class ConflictError extends Error {
  constructor(message = "Conflict") {
    super(message);
    this.name = "ConflictError";
  }
}

export function getReservations(db: Database.Database): Reservation[] {
  return db
    .prepare(
      `
    SELECT r.*, p.first_name AS person_name, c.short AS car_short
    FROM reservations r
    JOIN people p ON p.id = r.person_id
    JOIN cars c ON c.id = r.car_id
    ORDER BY r.start_date DESC
  `
    )
    .all() as Reservation[];
}

export function getReservationById(db: Database.Database, id: number): Reservation | null {
  return (
    (db
      .prepare(
        `
    SELECT r.*, p.first_name AS person_name, c.short AS car_short
    FROM reservations r
    JOIN people p ON p.id = r.person_id
    JOIN cars c ON c.id = r.car_id
    WHERE r.id = ?
  `
      )
      .get(id) as Reservation) ?? null
  );
}

export function insertReservation(db: Database.Database, input: ReservationInput): number {
  const existing = findIdByClientId(db, "reservations", input.client_id);
  if (existing !== null) return existing;
  const result = db
    .prepare(
      "INSERT INTO reservations (person_id,car_id,start_date,end_date,start_time,end_time,status,note,client_id,updated_at) VALUES (?,?,?,?,?,?,?,?,?,datetime('now'))"
    )
    .run(
      input.person_id,
      input.car_id,
      input.start_date,
      input.end_date,
      input.start_time ?? null,
      input.end_time ?? null,
      input.status ?? "pending",
      input.note ?? null,
      input.client_id ?? null
    );
  return result.lastInsertRowid as number;
}

export function updateReservation(
  db: Database.Database,
  id: number,
  input: ReservationInput,
  opts?: { expectedUpdatedAt?: string }
): void {
  if (opts?.expectedUpdatedAt) {
    const cur = db.prepare("SELECT updated_at FROM reservations WHERE id = ?").get(id) as
      | { updated_at: string }
      | undefined;
    if (!cur) throw new ConflictError("Reservation no longer exists");
    if (cur.updated_at !== opts.expectedUpdatedAt) {
      throw new ConflictError("Reservation was modified after this offline edit");
    }
  }
  const status = input.status ?? "pending";
  db.prepare(
    "UPDATE reservations SET person_id=?,car_id=?,start_date=?,end_date=?,start_time=?,end_time=?,status=?,note=? WHERE id=?"
  ).run(
    input.person_id,
    input.car_id,
    input.start_date,
    input.end_date,
    input.start_time ?? null,
    input.end_time ?? null,
    status,
    input.note ?? null,
    id
  );

  // Editing re-opens a reservation for approval (status → pending). Clear any
  // stale Google Calendar RSVP so a fresh owner accept/decline on the re-issued
  // invite is detected again (otherwise "accepted" would still equal the last
  // known value and the re-accept would be ignored). (#2)
  if (status === "pending") {
    db.prepare("UPDATE reservations SET last_known_response_status=NULL WHERE id=?").run(id);
  }
}

export function updateReservationStatus(db: Database.Database, id: number, status: string): void {
  db.prepare("UPDATE reservations SET status=? WHERE id=?").run(status, id);
}

export function deleteReservation(db: Database.Database, id: number): void {
  db.prepare("DELETE FROM reservations WHERE id=?").run(id);
}
