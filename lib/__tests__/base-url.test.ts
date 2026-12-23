import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({ env: { NEXT_PUBLIC_BASE_URL: "https://canonical.example" } }));
vi.mock("@/lib/tenants-config", () => ({
  getTenantsConfig: () => ({
    default: "main",
    sites: {
      "canonical.example": { slug: "main" },
      "wim.canonical.example": { slug: "wim" },
      "*.coops.example": { slug: "any" },
    },
  }),
}));

import { resolveBaseUrl } from "../base-url";

afterEach(() => vi.unstubAllEnvs());

describe("resolveBaseUrl", () => {
  it("uses the actual request origin in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(resolveBaseUrl(new Request("http://localhost:3359/api/people/1/invite"))).toBe(
      "http://localhost:3359"
    );
  });

  it("uses the configured canonical URL in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(resolveBaseUrl(new Request("http://internal-host:3000/api/x"))).toBe(
      "https://canonical.example"
    );
  });

  it("keeps the env-based URL under the test runner (so route tests are unaffected)", () => {
    vi.stubEnv("NODE_ENV", "test");
    expect(resolveBaseUrl(new Request("http://localhost/api/x"))).toBe("https://canonical.example");
  });

  describe("with several tenants in production", () => {
    const forHost = (host: string) => {
      vi.stubEnv("NODE_ENV", "production");
      return resolveBaseUrl(new Request("http://0.0.0.0:3000/api/x", { headers: { host } }));
    };

    it("uses the host of the tenant, so its links open its own site", () => {
      expect(forHost("wim.canonical.example")).toBe("https://wim.canonical.example");
      expect(forHost("WIM.canonical.example:443")).toBe("https://wim.canonical.example");
      expect(forHost("wim.canonical.example:80@evil.example")).toBe(
        "https://wim.canonical.example"
      );
      expect(forHost("canonical.example")).toBe("https://canonical.example");
    });

    it.each([
      "evil.example",
      "x.coops.example",
      "*.coops.example",
      "wim.canonical.example.",
      "evil.example@wim.canonical.example",
      "wim.canonical.example, evil.example",
      "[::1]:3000",
      "constructor",
      "",
    ])("never puts a host that is not listed by name in a link (%j)", (host) => {
      expect(forHost(host)).toBe("https://canonical.example");
    });

    it("ignores the forwarded host", () => {
      vi.stubEnv("NODE_ENV", "production");
      const headers = { host: "wim.canonical.example", "x-forwarded-host": "evil.example" };
      expect(resolveBaseUrl(new Request("http://0.0.0.0:3000/api/x", { headers }))).toBe(
        "https://wim.canonical.example"
      );
    });
  });
});
