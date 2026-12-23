import { AsyncLocalStorage } from "async_hooks";
import { NextRequest } from "next/server";
import { env } from "./env";
import { getTenantConfigForHost, getTenantsConfig } from "./tenants-config";

/** AsyncLocalStorage store to track current tenant slug across async call stacks */
const tenantStorage = new AsyncLocalStorage<string>();

/** Runs a function within the context of a specified tenant slug. */
export function runWithTenant<T>(tenantSlug: string, fn: () => T): T {
  return tenantStorage.run(tenantSlug, fn);
}

/** Gets the current tenant slug from the active AsyncLocalStorage store context, if any. */
export function getCurrentTenantSlug(): string | undefined {
  return tenantStorage.getStore();
}

/** A slug becomes a database file name, so it may only hold letters, digits, "-" and "_". */
export function isValidTenantSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9_-]*$/i.test(slug);
}

/**
 * Wraps a route handler that does not use `json()`, so that `getDb()` inside it opens the
 * database of the request's tenant instead of the default one.
 */
export function withTenant<R extends Request, A extends unknown[], T>(
  handler: (req: R, ...args: A) => T
): (req: R, ...args: A) => T {
  return (req, ...args) => runWithTenant(extractTenantSlug(req), () => handler(req, ...args));
}

/**
 * Extracts the tenant slug from an incoming HTTP request.
 * Strategy (Drupal multisite style):
 * 1. Match host in `tenants.json` site-mapping config (e.g. "wim.autodelen.bluette.be" -> "wim").
 * 2. Parse subdomain from `Host` header (e.g. `coop-a.localhost` or `coop-a.carsharing.app` -> `coop-a`).
 * 3. Fallback to `default` tenant slug in `tenants.json` or `env.DEFAULT_TENANT_SLUG` ("primary").
 *
 * Only the host decides. A tenant header in the request comes from the client and is ignored.
 */
export function extractTenantSlug(req: NextRequest | Request): string {
  const config = getTenantsConfig();
  const defaultSlug = config.default || env.DEFAULT_TENANT_SLUG || "primary";

  // 1. Drupal-style site-mapping match from tenants.json
  const host = req.headers.get("host") || "";
  const siteConfig = getTenantConfigForHost(host);
  if (siteConfig && siteConfig.slug) {
    return siteConfig.slug.trim().toLowerCase();
  }

  // 2. Dynamic subdomain check from host header
  const hostname = host.split(":")[0].toLowerCase();
  if (!hostname || hostname === "localhost" || /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
    return defaultSlug;
  }

  const parts = hostname.split(".");

  // Handle subdomain.localhost (e.g., coop-a.localhost -> parts: ['coop-a', 'localhost'])
  if (parts.length === 2 && parts[1] === "localhost") {
    const subdomain = parts[0];
    if (isValidTenantSlug(subdomain) && subdomain !== "www" && subdomain !== "app") {
      return subdomain;
    }
  }

  // Handle subdomain.domain.tld (e.g. coop-a.carsharing.app -> 3+ parts)
  if (parts.length >= 3) {
    const subdomain = parts[0];
    if (isValidTenantSlug(subdomain) && subdomain !== "www" && subdomain !== "app") {
      return subdomain;
    }
  }

  return defaultSlug;
}
