// Locked years and the log of changes, against a real database (#429).
import { runMigrations } from "@/lib/db/migrate";
import Database from "better-sqlite3";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  env: { SESSION_PASSWORD: "test-password-32-chars-minimum!!", NODE_ENV: "test" },
}));

const session = { tenantSlug: "primary", authenticated: true, personId: 1, isAdmin: false };
vi.mock("iron-session", () => ({ getIronSession: async () => session }));

let db: Database.Database;
vi.mock("@/lib/db", () => ({ getDb: () => db }));

const sent = vi.hoisted(() => ({
  notifyAdminOfChange: vi.fn(async () => {}),
  notifyUsersOfEvent: vi.fn(async () => {}),
  syncReservationCreate: vi.fn(async () => {}),
  syncReservationUpdate: vi.fn(async () => {}),
}));
vi.mock("@/lib/notify-admin", () => ({ notifyAdminOfChange: sent.notifyAdminOfChange }));
vi.mock("@/lib/notify-users", () => ({ notifyUsersOfEvent: sent.notifyUsersOfEvent }));
vi.mock("@/lib/reservation-sync", () => ({
  syncReservationCreate: sent.syncReservationCreate,
  syncReservationUpdate: sent.syncReservationUpdate,
  syncReservationDelete: vi.fn(async () => {}),
}));

import { GET as getLog } from "../admin/change-log/route";
import * as expense from "../expenses/[id]/route";
import * as expenses from "../expenses/route";
import * as fillup from "../fuel/[id]/route";
import * as fuel from "../fuel/route";
import * as payment from "../payments/[id]/route";
import * as payments from "../payments/route";
import * as person from "../people/[id]/route";
import * as settlement from "../settlement/[year]/route";
import * as trip from "../trips/[id]/route";
import * as trips from "../trips/route";
import * as car from "../vehicles/[id]/route";

const reading = { start_odometer: 100, end_odometer: 150 };
const routes = [
  {
    name: "trips",
    table: "trips",
    list: trips,
    one: trip,
    body: { date: "2026-12-01", ...reading },
  },
  {
    name: "fuel",
    table: "fuel_fillups",
    list: fuel,
    one: fillup,
    body: { date: "2026-12-01", amount: 50, liters: 30 },
  },
  {
    name: "expenses",
    table: "expenses",
    list: expenses,
    one: expense,
    body: { date: "2026-12-01", amount: 20 },
  },
  {
    name: "payments",
    table: "payments",
    list: payments,
    one: payment,
    // A payment counts for the year before it.
    body: { date: "2027-02-01", amount: 20 },
  },
];

const ADMIN = 1;
const OTHER = 2;
const OWNER = 3;
const as = (personId: number, isAdmin = false) => Object.assign(session, { personId, isAdmin });

let ip = 0;
function request(method: string, body: object) {
  return new Request("http://localhost/api/entry", {
    method,
    headers: {
      "Content-Type": "application/json",
      Cookie: "csrf-token=x",
      "x-csrf-token": "x",
      "x-forwarded-for": `198.51.100.${++ip}`,
    },
    body: method === "GET" ? undefined : JSON.stringify({ car_id: 1, ...body }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  as(ADMIN, true);
  db = new Database(":memory:");
  db.pragma("foreign_keys = ON");
  runMigrations(db);
  db.exec("DELETE FROM trips; DELETE FROM reservations"); // the migrations add a few
  db.exec(`INSERT INTO people (id,first_name,active) VALUES (1,'A',1),(2,'B',1),(3,'C',1);
    INSERT INTO cars (id,short,name,price_per_km,owner_person_id)
      VALUES (1,'X','x',0.2,3),(2,'Y','y',0.2,2)`);
});

const params = (id: number | string) => ({ params: Promise.resolve({ id: String(id) }) });
const toggleYear = (year: number) =>
  settlement.POST(request("POST", {}), { params: Promise.resolve({ year: String(year) }) });
const log = async () => (await getLog(request("GET", {}), params(0))).json();

describe.each(routes)("$name in a locked year", ({ name, table, list, one, body }) => {
  const nextYear = { ...body, date: name === "payments" ? "2028-02-01" : "2027-12-01" };
  const post = (extra: object) =>
    list.POST(request("POST", { person_id: ADMIN, ...body, ...extra }), params(0));
  const put = (id: number, extra: object) =>
    one.PUT(request("PUT", { person_id: ADMIN, ...body, ...extra }), params(id));
  const rows = () => db.prepare(`SELECT * FROM ${table}`).all();

  it("refuses to add, change, delete or move, also for an admin", async () => {
    const { id } = await (await post({})).json();
    const other = await (await post(nextYear)).json();
    await toggleYear(2026);
    const saved = rows();

    const answers = [
      await post({}),
      await put(id, { person_id: OTHER }),
      await put(id, nextYear), // out of the locked year
      await put(other.id, {}), // into it
      await one.DELETE(request("DELETE", {}), params(id)),
    ];
    for (const res of answers) {
      expect(res.status).toBe(423);
      expect(await res.json()).toEqual({ error: "Year 2026 is locked" });
    }
    expect(rows()).toEqual(saved);
    expect((await log()).map((r: { action: string }) => r.action)).toEqual(["lock"]);
  });

  it("allows it again once reopened, and logs the change and the deletion", async () => {
    const { id } = await (await post({})).json();
    await toggleYear(2026);
    await toggleYear(2026);
    expect((await put(id, { person_id: OTHER })).status).toBe(200);
    expect((await one.DELETE(request("DELETE", {}), params(id))).status).toBe(200);

    const [deleted, updated, unlocked, locked] = await log();
    expect([locked, unlocked]).toMatchObject([
      { action: "lock", entity: "year", entity_id: 2026, actor_name: "A" },
      { action: "unlock", entity: "year", entity_id: 2026 },
    ]);
    expect(updated).toMatchObject({
      action: "update",
      entity_id: id,
      actor_id: ADMIN,
      before: { person: "A" },
      after: { person: "B" },
    });
    expect(deleted).toMatchObject({ action: "delete", before: { person: "B" }, after: null });
  });

  it.each(["2026/12/01", "2026-13-01", "abcdefghij"])("refuses the date %s", async (date) => {
    expect((await post({ date })).status).toBe(400);
  });

  it("does not log a save that changes no figures", async () => {
    const { id } = await (await post({})).json();
    const extra = name === "payments" ? { note: "x" } : { location: "x", description: "x" };
    expect((await put(id, extra)).status).toBe(200);
    expect(await log()).toEqual([]);
  });
});

describe("log of prices and discounts", () => {
  it("logs a new price and a new discount, but not a new color", async () => {
    const carBody = { short: "X", name: "x", price_per_km: 0.2, owner_person_id: 3 };
    await car.PUT(request("PUT", { ...carBody, color: "red" }), params(1));
    expect(await log()).toEqual([]);
    await car.PUT(request("PUT", { ...carBody, price_per_km: 0.3 }), params(1));
    await person.PUT(
      request("PUT", { first_name: "B", discount: 0.5, discount_long: 0, active: 1 }),
      params(OTHER)
    );
    expect(await log()).toMatchObject([
      { entity: "person", before: { discount: 0 }, after: { discount: 0.5 } },
      { entity: "car", before: { price_per_km: 0.2 }, after: { price_per_km: 0.3 } },
    ]);
  });

  it("is for admins only", async () => {
    as(OWNER);
    expect((await getLog(request("GET", {}), params(0))).status).toBe(403);
  });
});
