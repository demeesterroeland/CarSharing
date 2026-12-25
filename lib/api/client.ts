import { t } from "@/lib/i18n";
import { describeServerMessage } from "@/lib/locked-year";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** The current security token from its cookie, to send as `x-csrf-token`. */
export function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)csrf-token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Without a session the server sends every request on to the login page. */
export function isLoginPage(res: Response): boolean {
  return res.redirected && new URL(res.url).pathname === "/login";
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const method = (options?.method ?? "GET").toUpperCase();
  let headers = options?.headers;

  if (MUTATING_METHODS.has(method)) {
    const token = getCsrfToken();
    if (token) {
      headers = { ...Object.fromEntries(new Headers(headers).entries()), "x-csrf-token": token };
    }
  }

  const mergedOptions: RequestInit = { ...options, headers };

  async function attempt(): Promise<Response> {
    return fetch(path, mergedOptions);
  }

  let res: Response;
  try {
    res = await attempt();
  } catch {
    // Network error — retry once
    res = await attempt();
  }

  if (isLoginPage(res)) throw new ApiError(401, "Not authenticated");

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    // A revoked session (epoch bump from an admin revoke, deactivation, or
    // "log out everywhere") 403s every API call. Broadcast it so the app-wide
    // SessionGuard can bounce the user to /login immediately, mid-session.
    if (res.status === 403 && body?.error === "Session revoked" && typeof window !== "undefined") {
      window.dispatchEvent(new Event("session-revoked"));
    }
    throw new ApiError(res.status, describeServerMessage(body.error ?? "Request failed", t));
  }

  return res.json() as Promise<T>;
}

/** What went wrong with a request sent without `apiFetch`. */
export async function toApiError(res: Response): Promise<ApiError> {
  const body = await res.json().catch(() => null);
  return new ApiError(res.status, describeServerMessage(body?.error ?? `HTTP ${res.status}`, t));
}

/** The error to show: that the year is locked, or else the general message. */
export function saveError(error: unknown, general: string): Error {
  return error instanceof ApiError && error.status === 423 ? error : new Error(general);
}
