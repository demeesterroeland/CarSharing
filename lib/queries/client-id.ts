import type Database from "better-sqlite3";

type EntryTable = "trips" | "fuel_fillups" | "expenses" | "reservations";

/**
 * Id of the entry saved earlier under this client id, or null when there is none. The offline
 * queue sends an entry again under the same client id when the first answer got lost.
 */
export function findIdByClientId(
  db: Database.Database,
  table: EntryTable,
  clientId: string | null | undefined
): number | null {
  if (!clientId) return null;
  const id = db.prepare(`SELECT id FROM ${table} WHERE client_id = ?`).pluck().get(clientId);
  return (id as number | undefined) ?? null;
}
