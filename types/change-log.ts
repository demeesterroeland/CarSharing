export type LoggedEntity = "trip" | "fuel" | "expense" | "payment" | "car" | "person" | "year";

export type FinancialValues = Record<string, string | number | null>;

export interface ChangeLogRow {
  id: number;
  /** UTC, `YYYY-MM-DD HH:MM:SS`. */
  created_at: string;
  actor_id: number | null;
  actor_name: string | null;
  action: "update" | "delete" | "lock" | "unlock";
  entity: LoggedEntity;
  entity_id: number;
  before: FinancialValues | null;
  after: FinancialValues | null;
}
