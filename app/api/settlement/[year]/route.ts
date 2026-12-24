import { badRequest, json, requireAdmin, requireAdminOrOwner } from "@/lib/api";
import { getDb } from "@/lib/db";
import { logYear } from "@/lib/queries/change-log";
import { getSettlement, lockSettlement, unlockSettlement } from "@/lib/queries/settlement";

export const GET = json(async (req, ctx) => {
  await requireAdminOrOwner(req);
  const year = Number((await ctx.params).year);
  if (!Number.isFinite(year) || year < 2000 || year > 2100) {
    badRequest("Invalid year");
  }
  return getSettlement(getDb(), year);
});

export const POST = json(async (req, ctx) => {
  const session = await requireAdmin(req);
  const year = Number((await ctx.params).year);
  if (!Number.isFinite(year) || year < 2000 || year > 2100) {
    badRequest("Invalid year");
  }
  const db = getDb();
  const { frozen } = getSettlement(db, year);
  db.transaction(() => {
    if (frozen) unlockSettlement(db, year);
    else lockSettlement(db, year, session.shortName ?? "admin");
    logYear(db, session, frozen ? "unlock" : "lock", year);
  })();
  return { ok: true };
});
