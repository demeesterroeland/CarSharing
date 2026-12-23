import { requireAdmin, requireAdminOrOwner, requireSession } from "@/lib/api";
import { runWithTenant } from "@/lib/tenant-context";
import { beforeEach, describe, expect, it, vi } from "vitest";

const session: Record<string, unknown> = {};
vi.mock("iron-session", () => ({ getIronSession: vi.fn(async () => session) }));
vi.mock("@/lib/db", () => ({ getDb: vi.fn(() => ({})) }));
vi.mock("@/lib/queries/people", () => ({
  getSessionEpoch: () => 0,
  isActivePerson: () => true,
}));

const req = new Request("http://localhost/api/trips");

describe("session belongs to the tenant of the request", () => {
  beforeEach(() => {
    Object.assign(session, { personId: 1, isAdmin: true, epoch: 0, tenantSlug: "coop-a" });
  });

  it("is accepted for its own tenant", async () => {
    await expect(runWithTenant("coop-a", () => requireSession(req))).resolves.toBeDefined();
    await expect(runWithTenant("coop-a", () => requireAdmin(req))).resolves.toBeDefined();
  });

  it("is refused for another tenant", async () => {
    await expect(runWithTenant("wim", () => requireSession(req))).rejects.toThrow();
    await expect(runWithTenant("wim", () => requireAdmin(req))).rejects.toThrow();
    await expect(runWithTenant("wim", () => requireAdminOrOwner(req))).rejects.toThrow();
  });

  it.each([undefined, ""])("is refused when it names no tenant (%j)", async (tenantSlug) => {
    session.tenantSlug = tenantSlug;
    await expect(runWithTenant("coop-a", () => requireSession(req))).rejects.toThrow("Forbidden");
    await expect(runWithTenant("coop-a", () => requireAdmin(req))).rejects.toThrow("Forbidden");
  });

  it("is refused when the request runs outside a tenant context", async () => {
    await expect(requireSession(req)).rejects.toThrow("Forbidden");
  });
});
