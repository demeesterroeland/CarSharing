import {
  conflict,
  forbidden,
  json,
  notFound,
  readBody,
  readId,
  requireAdminOrOwner,
  requireSession,
} from "@/lib/api";
import { getDb } from "@/lib/db";
import { carHasHistory, deleteCar, getCarById, updateCar } from "@/lib/queries/cars";
import { saveEntry } from "@/lib/queries/change-log";
import { carSchema, ownerCarPatchSchema } from "@/lib/schemas/car";

export const GET = json(async (req, ctx) => {
  await requireSession(req);
  const car = getCarById(getDb(), await readId(ctx));
  if (!car) notFound();
  return car;
});

export const PUT = json(async (req, ctx) => {
  const session = await requireAdminOrOwner(req);
  const id = await readId(ctx);
  const db = getDb();

  if (!session.isAdmin) {
    const current = getCarById(db, id);
    if (!current || current.owner_person_id !== session.personId) forbidden();
    const patch = await readBody(req, ownerCarPatchSchema);
    const car = {
      short: current.short,
      name: patch.name,
      price_per_km: patch.price_per_km,
      brand: current.brand,
      color: current.color,
      owner_person_id: current.owner_person_id,
      long_threshold: current.long_threshold,
      active: patch.active ?? current.active,
      expected_km: current.expected_km,
    };
    saveEntry(db, session, "car", id, () => updateCar(db, id, car));
    return { ok: true };
  }

  const data = await readBody(req, carSchema);
  saveEntry(db, session, "car", id, () => updateCar(db, id, data));
  return { ok: true };
});

export const DELETE = json(async (req, ctx) => {
  const session = await requireAdminOrOwner(req);
  const id = await readId(ctx);
  const db = getDb();
  const car = getCarById(db, id);
  if (!car) notFound();
  if (!session.isAdmin && car.owner_person_id !== session.personId) forbidden();
  if (carHasHistory(db, id)) conflict("Car has reservations or trips — deactivate instead");
  deleteCar(db, id);
  return { ok: true };
});
