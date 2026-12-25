import { NextRequest, NextResponse } from "next/server";
import { ZodError, type ZodSchema } from "zod";
import { validateCsrfToken } from "./csrf";
import { YearLockedError } from "./locked-year";
import { canChangeDriver, canEdit } from "./permissions";
import { checkRateLimit } from "./rate-limit";
import type { SessionData } from "./session";
import { extractTenantSlug, getCurrentTenantSlug, runWithTenant } from "./tenant-context";

// Re-export the pure permission helper so existing call sites that import it
// from "./api" keep working. The single source of truth lives in
// ./permissions (importable from both backend and frontend).
export { canEdit };

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

/** Throws an HttpError with status 404. */
export function notFound(msg = "Not found"): never {
  throw new HttpError(404, msg);
}

/** Throws an HttpError with status 400. */
export function badRequest(msg = "Bad request"): never {
  throw new HttpError(400, msg);
}

/** Throws an HttpError with status 403. */
export function forbidden(msg = "Forbidden"): never {
  throw new HttpError(403, msg);
}

/** Throws an HttpError with status 409. */
export function conflict(msg = "Conflict"): never {
  throw new HttpError(409, msg);
}

/**
 * Throws 403 unless the session was issued for the tenant of this request. A session without a
 * tenant, or a call outside a tenant context, is refused too.
 */
function assertSessionTenant(session: SessionData): void {
  const current = getCurrentTenantSlug();
  if (!current || session.tenantSlug !== current) forbidden();
}

/**
 * Throws 403 if the session has been revoked (its epoch no longer matches the
 * user's current `session_epoch`). Legacy cookies and unit-test sessions carry
 * no epoch and are treated as valid.
 */
async function assertSessionEpoch(session: SessionData): Promise<void> {
  if (session.epoch === undefined || session.personId === undefined) return;
  const { getDb } = await import("./db");
  const { getSessionEpoch } = await import("./queries/people");
  if (getSessionEpoch(getDb(), session.personId) !== session.epoch) {
    forbidden("Session revoked");
  }
}

/** Reads the session from the request and throws 403 if the user is not an admin. */
export async function requireAdmin(req: Request) {
  const { getIronSession } = await import("iron-session");
  const { sessionOptions } = await import("./session");
  const session = await getIronSession<SessionData>(req, NextResponse.next(), sessionOptions);
  assertSessionTenant(session);
  if (!session.isAdmin) forbidden();
  await assertSessionEpoch(session);
  if (session.personId) {
    const { getDb } = await import("./db");
    const { isActivePerson } = await import("./queries/people");
    if (!isActivePerson(getDb(), session.personId)) forbidden();
  }
  return session;
}

/** Throws 403 if the session user is neither admin nor an owner. Returns session. */
export async function requireAdminOrOwner(req: Request) {
  const { getIronSession } = await import("iron-session");
  const { sessionOptions } = await import("./session");
  const session = await getIronSession<SessionData>(req, NextResponse.next(), sessionOptions);
  assertSessionTenant(session);
  await assertSessionEpoch(session);
  if (session.isAdmin) return session;
  const personId = session.personId;
  if (!personId) forbidden();
  // isOwner is not stored in the session — check DB at runtime
  const { getDb } = await import("./db");
  const { isOwner } = await import("./queries/people");
  if (!isOwner(getDb(), personId)) forbidden();
  return session;
}

/**
 * Throws 403 unless the session user is an admin or the owner of the given car.
 * Used for actions that are the prerogative of the car's owner (e.g. approving
 * or rejecting reservations for that car) rather than the record's creator.
 */
export async function requireAdminOrCarOwner(
  req: Request,
  carId: number,
  db: import("better-sqlite3").Database
) {
  const session = await requireSession(req);
  if (session.isAdmin) return session;
  const { getCarById } = await import("./queries/cars");
  const car = getCarById(db, carId);
  if (!car || car.owner_person_id !== session.personId) {
    forbidden("Only the car owner or an admin may change this reservation's status");
  }
  return session;
}

/** Reads session from request; throws 403 if not authenticated (no personId). */
export async function requireSession(req: Request) {
  const { getIronSession } = await import("iron-session");
  const { sessionOptions } = await import("./session");
  const session = await getIronSession<SessionData>(req, NextResponse.next(), sessionOptions);
  assertSessionTenant(session);
  if (!session.personId) forbidden("Not authenticated");
  await assertSessionEpoch(session);
  const { getDb } = await import("./db");
  const { isActivePerson } = await import("./queries/people");
  if (!isActivePerson(getDb(), session.personId!)) forbidden("Not authenticated");
  return session;
}

/**
 * Throws 403 if the session user may not edit/delete the record.
 * Allowed: admin, record creator (person_id), or car owner (owner_person_id).
 * Returns the session so callers can use it (e.g. to send notifications).
 */
export async function requireCanEdit(
  req: Request,
  record: { person_id: number; car_id: number },
  db: import("better-sqlite3").Database
): Promise<SessionData> {
  const session = await requireSession(req);
  if (session.isAdmin) return session;
  const { getCarById } = await import("./queries/cars");
  const car = getCarById(db, record.car_id);
  if (!canEdit(session.personId!, false, record, car?.owner_person_id ?? null)) {
    forbidden("Not allowed to edit this record");
  }
  return session;
}

/** Throws 403 when a non-admin creates an entry in someone else's name. */
export function requireOwnEntry(session: SessionData, personId: number): void {
  if (!session.isAdmin && personId !== session.personId) {
    forbidden("Not allowed to enter this in someone else's name");
  }
}

/**
 * Throws 403 when an edit leaves the entry in a place the person has no say over. The result must
 * be an entry they may edit too, so a car's owner can't move someone's entry to another owner's
 * car. Only an admin changes whose entry it is; with `ownerChangesDriver` also the car's owner.
 */
export async function requireAllowedEdit(
  session: SessionData,
  db: import("better-sqlite3").Database,
  before: { person_id: number; car_id: number },
  after: { person_id: number; car_id: number },
  { ownerChangesDriver = false } = {}
): Promise<void> {
  if (session.isAdmin) return;
  const { getCarById } = await import("./queries/cars");
  const ownerOf = (carId: number) => getCarById(db, carId)?.owner_person_id ?? null;
  const ownerAfter = ownerOf(after.car_id);
  if (after.person_id !== before.person_id) {
    const allowed =
      ownerChangesDriver &&
      canChangeDriver(session.personId, false, ownerOf(before.car_id), ownerAfter);
    if (!allowed) forbidden("Not allowed to change who this belongs to");
  }
  if (!canEdit(session.personId!, false, after, ownerAfter)) {
    forbidden("Not allowed to move this to someone else's car");
  }
}

/**
 * The status a saved reservation gets: approving is up to the car's owner or an admin, so from
 * anyone else it is always pending.
 */
export async function reservationStatusFor(
  session: SessionData,
  db: import("better-sqlite3").Database,
  data: { car_id: number; status?: "pending" | "confirmed" | "rejected" }
) {
  const { getCarById } = await import("./queries/cars");
  const ownsCar = getCarById(db, data.car_id)?.owner_person_id === session.personId;
  return session.isAdmin || ownsCar ? data.status : "pending";
}

type Handler<T> = (
  req: Request,
  ctx: { params: Promise<Record<string, string>> }
) => Promise<T> | T;

const MUTATING_METHODS = ["POST", "PUT", "PATCH", "DELETE"];

/** Wraps a route handler with rate limiting, CSRF validation, and JSON response formatting. */
export function json<T>(handler: Handler<T>) {
  return async (req: Request, ctx: { params: Promise<Record<string, string>> }) => {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const pathname = new URL(req.url).pathname;
    const isLogin = pathname === "/api/auth/login";
    const rl = checkRateLimit(
      `${ip}:${pathname}`,
      isLogin ? { max: 5, windowMs: 15 * 60 * 1000 } : { max: 120, windowMs: 60 * 1000 }
    );
    if (!rl.ok) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }
    try {
      if (MUTATING_METHODS.includes(req.method ?? "")) {
        if (!validateCsrfToken(req as NextRequest)) {
          return NextResponse.json({ error: "invalid_csrf" }, { status: 403 });
        }
      }
      const tenantSlug = extractTenantSlug(req);
      const result = await runWithTenant(tenantSlug, () => handler(req, ctx));
      if (result instanceof NextResponse) return result;
      return NextResponse.json(result);
    } catch (err) {
      if (err instanceof HttpError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      if (err instanceof YearLockedError) {
        return NextResponse.json({ error: err.message }, { status: 423 });
      }
      if (err instanceof ZodError) {
        return NextResponse.json(
          { error: "Validation failed", issues: err.issues },
          { status: 400 }
        );
      }
      console.error("[api]", err);
      return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
  };
}

/**
 * Parses and validates the JSON request body against a Zod schema.
 * @param req - Incoming request.
 * @param schema - Zod schema to validate against.
 * @returns Parsed and validated body.
 */
export async function readBody<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  const raw = await req.json().catch(() => badRequest("Invalid JSON"));
  return schema.parse(raw);
}

/**
 * Resolves and validates the `id` route parameter as a positive integer.
 * @param ctx - Route context containing the awaitable params.
 * @returns Numeric id.
 */
export async function readId(ctx: { params: Promise<Record<string, string>> }): Promise<number> {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) badRequest(`Invalid id: ${id}`);
  return n;
}
