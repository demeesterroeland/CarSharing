// app/api/vehicles/[id]/last-state/route.test.ts
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  env: { SESSION_PASSWORD: "test-password-32-chars-minimum!!", NODE_ENV: "test" },
}));

vi.mock("@/lib/db", () => ({ getDb: vi.fn(() => ({})) }));

const mockGetLastCarState = vi.fn();
vi.mock("@/lib/queries/car-state", () => ({
  getLastCarState: (...a: unknown[]) => mockGetLastCarState(...a),
}));

import { GET } from "./route";

const ctx = { params: Promise.resolve({ id: "5" }) };

function getReq(query = "") {
  return new Request(`http://localhost/api/vehicles/5/last-state${query}`);
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGetLastCarState.mockReturnValue({ odometer: 12345, location: "Garage", source: "trip" });
});

describe("GET /api/vehicles/[id]/last-state", () => {
  it("returns the last car state when it exists", async () => {
    const res = await GET(getReq(), ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ odometer: 12345, location: "Garage", source: "trip" });
    expect(mockGetLastCarState).toHaveBeenCalledOnce();
  });

  it("returns null when the car has no recorded state", async () => {
    mockGetLastCarState.mockReturnValue(null);
    const res = await GET(getReq(), ctx);
    expect(res.status).toBe(200);
    expect(await res.json()).toBeNull();
  });

  it("asks for the latest state without a date", async () => {
    await GET(getReq(), ctx);
    expect(mockGetLastCarState).toHaveBeenCalledWith({}, 5, undefined);
  });

  it("passes a valid date on", async () => {
    const res = await GET(getReq("?date=2026-02-10"), ctx);
    expect(res.status).toBe(200);
    expect(mockGetLastCarState).toHaveBeenCalledWith({}, 5, "2026-02-10");
  });

  it.each(["2026-2-1", "yesterday", "2026-02-30", "2026-13-01", ""])(
    "rejects the date %j",
    async (date) => {
      const res = await GET(getReq(`?date=${date}`), ctx);
      expect(res.status).toBe(400);
      expect(mockGetLastCarState).not.toHaveBeenCalled();
    }
  );
});
