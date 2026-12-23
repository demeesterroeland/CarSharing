import { env } from "@/lib/env";
import { getTenantsConfig } from "@/lib/tenants-config";

/**
 * Resolve the absolute base URL for links generated server-side (invite, magic
 * link, password reset, calendar webhook callback).
 *
 * In development the configured `NEXT_PUBLIC_BASE_URL` is typically a fixed
 * `http://localhost:3000`, which is wrong whenever the dev server runs on a
 * different port — so derive the base URL from the actual request instead.
 *
 * In production (and under the test runner) the configured canonical URL stays
 * authoritative, falling back to the request origin only when it isn't set.
 * Its host is replaced by the request's host when that host is listed by name in
 * `tenants.json`, so the links of each tenant open its own site. Any other host
 * comes from the client and never ends up in a link.
 */
export function resolveBaseUrl(req: Request): string {
  if (process.env.NODE_ENV === "development") {
    return new URL(req.url).origin;
  }
  if (!env.NEXT_PUBLIC_BASE_URL) return new URL(req.url).origin;

  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const sites = getTenantsConfig().sites ?? {};
  if (host.startsWith("*") || !Object.hasOwn(sites, host)) return env.NEXT_PUBLIC_BASE_URL;

  const url = new URL(env.NEXT_PUBLIC_BASE_URL);
  if (url.hostname === host) return env.NEXT_PUBLIC_BASE_URL;
  url.hostname = host;
  return url.origin;
}
