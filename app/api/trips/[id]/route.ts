import {
  badRequest,
  json,
  notFound,
  readBody,
  readId,
  requireAllowedEdit,
  requireCanEdit,
} from "@/lib/api";
import { getOneHandler } from "@/lib/api/crud-handler";
import { getDb } from "@/lib/db";
import { notifyAdminOfChange } from "@/lib/notify-admin";
import { isReadingChange, readingsOrdered } from "@/lib/odometer";
import { saveEntry } from "@/lib/queries/change-log";
import { ConflictError, deleteTrip, getTripById, updateTrip } from "@/lib/queries/trips";
import { tripSchema } from "@/lib/schemas/trip";
import { NextResponse } from "next/server";

export const GET = getOneHandler(getTripById);

export const PUT = json(async (req: Request, ctx) => {
  const id = await readId(ctx);
  const db = getDb();
  const existing = getTripById(db, id);
  if (!existing) notFound();
  const session = await requireCanEdit(req, existing, db);
  const data = await readBody(req, tripSchema);
  await requireAllowedEdit(session, db, existing, data, { ownerChangesDriver: true });
  // An old 0 km trip stays editable; the order is only checked when a reading changes.
  const original = { start: existing.start_odometer, end: existing.end_odometer };
  if (
    isReadingChange(original, data.start_odometer, data.end_odometer) &&
    !readingsOrdered(data.start_odometer, data.end_odometer)
  ) {
    badRequest("End odometer must be higher than start odometer");
  }
  const expectedUpdatedAt = req.headers.get("X-Expected-Updated-At") ?? undefined;
  try {
    saveEntry(db, session, "trip", id, () => updateTrip(db, id, data, { expectedUpdatedAt }));
    notifyAdminOfChange({
      db,
      actor: session,
      action: "updated",
      entity: "trip",
      details: [
        `Trip ID: ${id}`,
        `Date: ${data.date}`,
        `Car ID: ${data.car_id}`,
        `Distance: ${data.end_odometer - data.start_odometer} km`,
        ...(data.location ? [`Location: ${data.location}`] : []),
      ].join("\n"),
    }).catch(() => {});
    const saved = getTripById(db, id);
    return NextResponse.json({ ok: true, km: saved?.km, amount: saved?.amount });
  } catch (e) {
    if (e instanceof ConflictError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    throw e;
  }
});

export const DELETE = json(async (req: Request, ctx) => {
  const id = await readId(ctx);
  const db = getDb();
  const existing = getTripById(db, id);
  if (!existing) notFound();
  const session = await requireCanEdit(req, existing, db);
  saveEntry(db, session, "trip", id, () => deleteTrip(db, id));
  notifyAdminOfChange({
    db,
    actor: session,
    action: "deleted",
    entity: "trip",
    details: [
      `Trip ID: ${id}`,
      `Date: ${existing.date}`,
      `Car ID: ${existing.car_id}`,
      `Distance: ${existing.km} km`,
    ].join("\n"),
  }).catch(() => {});
  return NextResponse.json({ deleted: true });
});
