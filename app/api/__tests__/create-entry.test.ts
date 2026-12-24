// The four routes that create an entry, against a real database: who may enter for whom,
// and what happens when the offline queue sends an entry a second time.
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

import * as expense from "../expenses/[id]/route";
import * as expenses from "../expenses/route";
import * as fillup from "../fuel/[id]/route";
import * as fuel from "../fuel/route";
import * as reservation from "../reservations/[id]/route";
import * as reservations from "../reservations/route";
import * as trip from "../trips/[id]/route";
import * as trips from "../trips/route";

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
    name: "reservations",
    table: "reservations",
    list: reservations,
    one: reservation,
    body: { start_date: "2026-12-01", end_date: "2026-12-02" },
  },
];

const ME = 1;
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
    body: JSON.stringify({ car_id: 1, ...body }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  as(ME);
  db = new Database(":memory:");
  db.pragma("foreign_keys = ON");
  runMigrations(db);
  db.exec("DELETE FROM trips; DELETE FROM reservations"); // the migrations add a few
  db.exec(`INSERT INTO people (id,first_name,active) VALUES (1,'A',1),(2,'B',1),(3,'C',1);
    INSERT INTO cars (id,short,name,price_per_km,owner_person_id)
      VALUES (1,'X','x',0.2,3),(2,'Y','y',0.2,2)`);
});

describe.each(routes)("/api/$name", ({ table, list, one, body }) => {
  const post = (extra: object) =>
    list.POST(request("POST", { ...body, ...extra }), { params: Promise.resolve({}) });
  const put = (id: number, extra: object) =>
    one.PUT(request("PUT", { ...body, ...extra }), { params: Promise.resolve({ id: String(id) }) });
  const people = () =>
    db.prepare(`SELECT person_id FROM ${table} ORDER BY id`).pluck().all() as number[];

  it("saves an own entry", async () => {
    expect((await post({ person_id: ME })).status).toBe(201);
    expect(people()).toEqual([ME]);
  });

  it("refuses an entry in someone else's name", async () => {
    expect((await post({ person_id: OTHER })).status).toBe(403);
    expect(people()).toEqual([]);
    expect(sent.notifyAdminOfChange).not.toHaveBeenCalled();
  });

  it(`${table === "trips" ? "lets" : "does not let"} the car's owner enter for someone else`, async () => {
    as(OWNER);
    const status = table === "trips" ? 201 : 403;
    expect((await post({ person_id: ME })).status).toBe(status);
  });

  it("lets an admin enter for someone else", async () => {
    as(ME, true);
    expect((await post({ person_id: OTHER })).status).toBe(201);
    expect(people()).toEqual([OTHER]);
  });

  it("does not let a member move an entry to someone else", async () => {
    const { id } = await (await post({ person_id: ME })).json();
    expect((await put(id, { person_id: OTHER })).status).toBe(403);
    expect(people()).toEqual([ME]);
  });

  it("still lets the car's owner correct a member's entry, and an admin move it", async () => {
    const { id } = await (await post({ person_id: ME })).json();
    as(OWNER);
    expect((await put(id, { person_id: ME })).status).toBe(200);
    as(OTHER, true);
    expect((await put(id, { person_id: OTHER })).status).toBe(200);
    expect(people()).toEqual([OTHER]);
  });

  const ownerMoves = table === "trips" || table === "fuel_fillups";
  it(`${ownerMoves ? "lets" : "does not let"} the car's owner move an entry to someone else`, async () => {
    const { id } = await (await post({ person_id: ME })).json();
    as(OWNER);
    expect((await put(id, { person_id: OTHER })).status).toBe(ownerMoves ? 200 : 403);
    expect(people()).toEqual([ownerMoves ? OTHER : ME]);
  });

  it("does not let an owner move an entry to someone else on another owner's car", async () => {
    const { id } = await (await post({ person_id: ME })).json();
    as(OWNER);
    expect((await put(id, { person_id: OTHER, car_id: 2 })).status).toBe(403);
    expect(people()).toEqual([ME]);
  });

  it("lets members move only their own entries to someone else's car", async () => {
    const { id } = await (await post({ person_id: ME })).json();
    const car = () => db.prepare(`SELECT car_id FROM ${table}`).pluck().get();
    as(OWNER);
    expect((await put(id, { person_id: ME, car_id: 2 })).status).toBe(403);
    expect(car()).toBe(1);
    as(ME);
    expect((await put(id, { person_id: ME, car_id: 2 })).status).toBe(200);
    expect(car()).toBe(2);
  });

  it("treats an empty client id as none", async () => {
    await post({ person_id: ME, client_id: "" });
    expect((await post({ person_id: ME, client_id: "" })).status).toBe(201);
    expect(people()).toEqual([ME, ME]);
  });

  it("returns the saved entry when it is sent again, without repeating the rest", async () => {
    const entry = { person_id: ME, client_id: "c-1" };
    const first = await post(entry);
    const calls = Object.values(sent).map((f) => f.mock.calls.length);
    expect(calls.some((n) => n > 0)).toBe(true);

    const again = await post(entry);
    expect(first.status).toBe(201);
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual(await first.json());
    expect(people()).toEqual([ME]);
    expect(Object.values(sent).map((f) => f.mock.calls.length)).toEqual(calls);
  });
});

describe("status of a reservation", () => {
  const dates = { start_date: "2026-12-01", end_date: "2026-12-02" };
  const post = (extra: object) =>
    reservations.POST(request("POST", { ...dates, status: "confirmed", ...extra }), {
      params: Promise.resolve({}),
    });
  const put = (id: number, extra: object) =>
    reservation.PUT(request("PUT", { ...dates, status: "confirmed", ...extra }), {
      params: Promise.resolve({ id: String(id) }),
    });
  const status = () => db.prepare("SELECT status FROM reservations").pluck().get();

  it("is always pending when a member saves it", async () => {
    const { id } = await (await post({ person_id: ME })).json();
    expect(status()).toBe("pending");
    expect((await put(id, { person_id: ME })).status).toBe(200);
    expect(status()).toBe("pending");
  });

  it("can be set by the car's owner and by an admin", async () => {
    as(OWNER);
    const { id } = await (await post({ person_id: OWNER })).json();
    expect(status()).toBe("confirmed");
    // Moving it to someone else's car needs that owner's approval.
    await put(id, { person_id: OWNER, car_id: 2 });
    expect(status()).toBe("pending");
    as(ME, true);
    await put(id, { person_id: OWNER, car_id: 2 });
    expect(status()).toBe("confirmed");
  });
});
