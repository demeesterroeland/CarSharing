import { YearLockedError } from "@/lib/locked-year";
import type { ChangeLogRow, FinancialValues, LoggedEntity } from "@/types/change-log";
import type Database from "better-sqlite3";

const FULL_NAME = "TRIM(p.first_name || ' ' || COALESCE(p.last_name, ''))";
const WITH_PERSON_AND_CAR =
  "LEFT JOIN people p ON p.id = e.person_id LEFT JOIN cars c ON c.id = e.car_id";
const DATE_YEAR = "CAST(strftime('%Y', e.date) AS INTEGER)";

/**
 * The settlement year an entry counts for (null when it has none), and the values that decide
 * what people pay. Places, notes and receipts stay out of the log.
 */
const SNAPSHOTS: Record<Exclude<LoggedEntity, "year">, string> = {
  trip: `SELECT ${DATE_YEAR} AS year, e.date, ${FULL_NAME} AS person, c.name AS car,
           e.start_odometer, e.end_odometer, e.km, e.amount
         FROM trips e ${WITH_PERSON_AND_CAR} WHERE e.id = ?`,
  fuel: `SELECT ${DATE_YEAR} AS year, e.date, ${FULL_NAME} AS person, c.name AS car,
           e.amount, e.liters, e.settled_outside
         FROM fuel_fillups e ${WITH_PERSON_AND_CAR} WHERE e.id = ?`,
  expense: `SELECT ${DATE_YEAR} AS year, e.date, ${FULL_NAME} AS person, c.name AS car,
           e.amount, e.category, e.settled_outside
         FROM expenses e ${WITH_PERSON_AND_CAR} WHERE e.id = ?`,
  payment: `SELECT e.year, e.date, ${FULL_NAME} AS person, e.amount
         FROM payments e LEFT JOIN people p ON p.id = e.person_id WHERE e.id = ?`,
  car: `SELECT NULL AS year, e.name AS car, e.price_per_km, e.long_threshold,
           ${FULL_NAME} AS owner
         FROM cars e LEFT JOIN people p ON p.id = e.owner_person_id WHERE e.id = ?`,
  person: `SELECT NULL AS year, ${FULL_NAME} AS person, p.discount, p.discount_long
         FROM people p WHERE p.id = ?`,
};

/** Who makes the change: the session, so an admin's own name also while cloaked. */
interface Actor {
  personId?: number;
}

function read(db: Database.Database, entity: Exclude<LoggedEntity, "year">, id: number) {
  const row = db.prepare(SNAPSHOTS[entity]).get(id) as
    | (FinancialValues & { year: number | null })
    | undefined;
  if (!row) return null;
  const { year, ...values } = row;
  return { year, values };
}

export function getLockedYears(db: Database.Database): number[] {
  return db.prepare("SELECT year FROM settlements ORDER BY year").pluck().all() as number[];
}

function assertOpen(db: Database.Database, year: number | null | undefined): void {
  if (year == null) return;
  if (db.prepare("SELECT 1 FROM settlements WHERE year = ?").get(year)) {
    throw new YearLockedError(year);
  }
}

function log(
  db: Database.Database,
  actor: Actor,
  action: ChangeLogRow["action"],
  entity: LoggedEntity,
  id: number,
  before: FinancialValues | null,
  after: FinancialValues | null
): void {
  db.prepare(
    `INSERT INTO change_log (actor_id, actor_name, action, entity, entity_id, before_json, after_json)
     VALUES (@actorId, (SELECT ${FULL_NAME} FROM people p WHERE p.id = @actorId),
             @action, @entity, @id, @before, @after)`
  ).run({
    actorId: actor.personId ?? null,
    action,
    entity,
    id,
    before: before && JSON.stringify(before),
    after: after && JSON.stringify(after),
  });
}

/**
 * Runs one write to an entry. Everything that changes these entries goes through here:
 * - nothing is written when the entry is in a locked year, before or after the write;
 * - a change or deletion is logged, in the same transaction. A new entry is not: the entry
 *   itself shows what was entered.
 *
 * @param id - The entry to change or delete; null for a new one, then `write` returns its id.
 */
export function saveEntry<T>(
  db: Database.Database,
  actor: Actor,
  entity: Exclude<LoggedEntity, "year">,
  id: number | null,
  write: () => T
): T {
  return db.transaction(() => {
    const before = id === null ? null : read(db, entity, id);
    assertOpen(db, before?.year);
    const result = write();
    const after = read(db, entity, id ?? (result as number));
    assertOpen(db, after?.year);
    if (id !== null && before) {
      if (!after) log(db, actor, "delete", entity, id, before.values, null);
      else if (JSON.stringify(before.values) !== JSON.stringify(after.values)) {
        log(db, actor, "update", entity, id, before.values, after.values);
      }
    }
    return result;
  })();
}

/** Logs that a year was locked or opened again. */
export function logYear(
  db: Database.Database,
  actor: Actor,
  action: "lock" | "unlock",
  year: number
): void {
  log(db, actor, action, "year", year, null, null);
}

export function getChangeLog(db: Database.Database, limit = 500): ChangeLogRow[] {
  const rows = db.prepare("SELECT * FROM change_log ORDER BY id DESC LIMIT ?").all(limit) as (Omit<
    ChangeLogRow,
    "before" | "after"
  > & {
    before_json: string | null;
    after_json: string | null;
  })[];
  return rows.map(({ before_json, after_json, ...row }) => ({
    ...row,
    before: before_json ? JSON.parse(before_json) : null,
    after: after_json ? JSON.parse(after_json) : null,
  }));
}
