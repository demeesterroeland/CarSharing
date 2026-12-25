import { json, requireOwnEntry, requireSession } from "@/lib/api";
import { listHandler } from "@/lib/api/crud-handler";
import { getDb } from "@/lib/db";
import { notifyAdminOfChange } from "@/lib/notify-admin";
import { saveEntry } from "@/lib/queries/change-log";
import { findIdByClientId } from "@/lib/queries/client-id";
import { getFuelFillupById, getFuelFillups, insertFuelFillup } from "@/lib/queries/fuel-fillups";
import { fuelFillupSchema } from "@/lib/schemas/fuel-fillup";
import { NextResponse } from "next/server";

export const GET = listHandler(getFuelFillups);

export const POST = json(async (req: Request) => {
  const session = await requireSession(req);
  const raw = await req.json();
  const data = fuelFillupSchema.parse(raw);
  requireOwnEntry(session, data.person_id);
  const client_id = typeof raw.client_id === "string" && raw.client_id ? raw.client_id : null;
  const db = getDb();
  // Sent again because the first answer got lost: already saved, notified and synced.
  const saved = findIdByClientId(db, "fuel_fillups", client_id);
  if (saved !== null) return NextResponse.json(getFuelFillupById(db, saved));
  const id = saveEntry(db, session, "fuel", null, () =>
    insertFuelFillup(db, { ...data, client_id })
  );
  const fillup = getFuelFillupById(db, id);
  notifyAdminOfChange({
    db,
    actor: session,
    action: "created",
    entity: "fuel fill-up",
    details: [
      `Date: ${data.date}`,
      `Car ID: ${data.car_id}`,
      `Amount: €${data.amount}`,
      `Liters: ${data.liters} L`,
      ...(data.location ? [`Location: ${data.location}`] : []),
    ].join("\n"),
  }).catch(() => {});
  return NextResponse.json(fillup, { status: 201 });
});
