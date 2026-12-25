import { json, requireOwnEntry, requireSession } from "@/lib/api";
import { listHandler } from "@/lib/api/crud-handler";
import { getDb } from "@/lib/db";
import { notifyAdminOfChange } from "@/lib/notify-admin";
import { saveEntry } from "@/lib/queries/change-log";
import { findIdByClientId } from "@/lib/queries/client-id";
import { getExpenseById, getExpenses, insertExpense } from "@/lib/queries/expenses";
import { expenseSchema } from "@/lib/schemas/expense";
import { NextResponse } from "next/server";

export const GET = listHandler(getExpenses);

export const POST = json(async (req: Request) => {
  const session = await requireSession(req);
  const raw = await req.json();
  const data = expenseSchema.parse(raw);
  requireOwnEntry(session, data.person_id);
  const client_id = typeof raw.client_id === "string" && raw.client_id ? raw.client_id : null;
  const db = getDb();
  // Sent again because the first answer got lost: already saved, notified and synced.
  const saved = findIdByClientId(db, "expenses", client_id);
  if (saved !== null) return NextResponse.json(getExpenseById(db, saved));
  const id = saveEntry(db, session, "expense", null, () =>
    insertExpense(db, { ...data, client_id })
  );
  const expense = getExpenseById(db, id);
  notifyAdminOfChange({
    db,
    actor: session,
    action: "created",
    entity: "expense",
    details: [
      `Date: ${data.date}`,
      `Car ID: ${data.car_id}`,
      `Amount: €${data.amount}`,
      ...(data.description ? [`Description: ${data.description}`] : []),
      ...(data.category ? [`Category: ${data.category}`] : []),
    ].join("\n"),
  }).catch(() => {});
  return NextResponse.json(expense, { status: 201 });
});
