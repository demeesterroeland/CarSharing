import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  env: {
    SESSION_PASSWORD: "test-password-32-chars-minimum!!",
    NODE_ENV: "test",
    NEXT_PUBLIC_BASE_URL: "http://localhost:3000",
  },
}));

// Default: unauthenticated session. Individual tests can override.
const mockGetIronSession = vi.fn(async () => ({ authenticated: false }) as Record<string, unknown>);
vi.mock("iron-session", () => ({
  getIronSession: (...a: unknown[]) => mockGetIronSession(...(a as [])),
}));

import { NextRequest } from "next/server";
import { proxy } from "./proxy";

function reqFor(path: string) {
  return new NextRequest(new URL(path, "http://localhost"));
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGetIronSession.mockResolvedValue({ authenticated: false });
});

describe("proxy auth gating", () => {
  it("lets the Google calendar webhook through unauthenticated (public path)", async () => {
    // Regression for #339: the webhook POST carries no session cookie. If proxy
    // redirects it to /login, all inbound Google Calendar sync is dead.
    const res = await proxy(reqFor("/api/calendar-webhook"));
    expect(res.status).not.toBe(307);
    expect(res.headers.get("location")).toBeNull();
  });

  it("redirects an unauthenticated protected route to /login", async () => {
    const res = await proxy(reqFor("/api/reservations"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login");
  });
});

describe("proxy tenant isolation", () => {
  const onHost = (host: string, headers: Record<string, string> = {}) =>
    new NextRequest(new URL("/api/reservations", `http://${host}`), {
      headers: { host, ...headers },
    });
  const session = (over: Record<string, unknown>) => {
    const s = { authenticated: true, personId: 1, destroy: vi.fn(), save: vi.fn(), ...over };
    mockGetIronSession.mockResolvedValue(s);
    return s;
  };

  it("lets a session through on the host of its own tenant", async () => {
    session({ tenantSlug: "coop-a" });
    const res = await proxy(onHost("coop-a.localhost"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-tenant-slug")).toBe("coop-a");
  });

  it("refuses a session of another tenant, whatever header the client sends", async () => {
    const s = session({ tenantSlug: "primary" });
    const res = await proxy(onHost("coop-a.localhost", { "x-tenant-slug": "primary" }));
    expect(res.headers.get("location")).toContain("/login");
    expect(s.destroy).toHaveBeenCalled();
  });

  it("refuses a session without a tenant: it cannot be told whose it is", async () => {
    const s = session({});
    const res = await proxy(onHost("coop-a.localhost"));
    expect(res.headers.get("location")).toContain("/login");
    expect(s.destroy).toHaveBeenCalled();
  });

  it("does not pass on tenant headers of the client", async () => {
    session({ tenantSlug: "primary" });
    const res = await proxy(
      onHost("localhost", { "x-tenant-slug": "coop-a", "x-tenant-name": "Fake" })
    );
    expect(res.headers.get("x-middleware-request-x-tenant-slug")).toBe("primary");
    expect(res.headers.get("x-middleware-request-x-tenant-name")).toBeNull();
  });

  it("keeps a reset link usable for a browser with a session of no or another tenant", async () => {
    for (const tenantSlug of [undefined, "primary"]) {
      session({ tenantSlug });
      const res = await proxy(
        new NextRequest("http://coop-a.localhost/reset/abc", {
          headers: { host: "coop-a.localhost" },
        })
      );
      expect(res.status).toBe(200);
      expect(res.headers.get("location")).toBeNull();
    }
  });

  it("still sends a signed-in user away from the login page", async () => {
    session({ tenantSlug: "coop-a" });
    const res = await proxy(
      new NextRequest("http://coop-a.localhost/login", { headers: { host: "coop-a.localhost" } })
    );
    expect(res.status).toBe(307);
  });
});
