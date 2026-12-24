"use client";
import { getCsrfToken } from "@/lib/api/client";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useOnlineState } from "./online-state";
import type { QueuedMutation } from "./outbox";
import { count, peek, remove, setOutboxPerson, update, withSendLock } from "./outbox";

export interface DrainResult {
  drained: number;
  conflicts: number;
  /** Change refused by the server: dropped, but reported to the user. */
  rejected: number;
  failed: number;
}

export interface DrainOptions {
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
  onSuccess?: (item: QueuedMutation, response: unknown) => void;
  onConflict?: (item: QueuedMutation) => void;
  onRejected?: (item: QueuedMutation, message: string) => void;
}

/** How often queued changes that could not be sent are tried again. */
const RETRY_INTERVAL_MS = 30 * 1000;

/** Without an answer after this long, sending stops until the next try. */
const SEND_TIMEOUT_MS = 30 * 1000;

/** 403 answers about the session or its security token, not about the change itself. */
const SESSION_ERRORS = ["invalid_csrf", "Session revoked", "Not authenticated"];

/** True when the same change can still succeed later, e.g. after signing in again. */
export function canRetry(res: Response, error: unknown): boolean {
  if (res.status >= 500 || [401, 408, 429].includes(res.status)) return true;
  return res.status === 403 && SESSION_ERRORS.includes(String(error));
}

let draining = false; // single-flight guard

export async function drainOutbox(opts: DrainOptions = {}): Promise<DrainResult> {
  if (draining) return { drained: 0, conflicts: 0, rejected: 0, failed: 0 };
  draining = true;
  const fetcher = opts.fetch ?? fetch;
  let drained = 0,
    conflicts = 0,
    rejected = 0,
    failed = 0;
  try {
    while (true) {
      const head = await peek();
      if (!head) break;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(head.headers ?? {}),
      };
      // The token of this moment: the one from when the change was queued may be gone.
      const token = getCsrfToken();
      if (token) headers["x-csrf-token"] = token;
      if (head.expectedUpdatedAt) headers["X-Expected-Updated-At"] = head.expectedUpdatedAt;

      let res: Response;
      try {
        res = await fetcher(head.url, {
          method: head.method,
          headers,
          body: head.method === "DELETE" ? undefined : JSON.stringify(head.body),
          // Without a session the server redirects to the login page. Following that would
          // make the answer look like a success.
          redirect: "manual",
          signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
        });
      } catch {
        await update(head.id, { attempts: head.attempts + 1, last_error: "network" });
        failed++;
        break; // network failure → stop draining, will retry on next online event
      }

      if (res.status === 409) {
        await remove(head.id);
        conflicts++;
        opts.onConflict?.(head);
        continue;
      }

      if (res.type === "opaqueredirect") {
        await update(head.id, { attempts: head.attempts + 1, last_error: "signed-out" });
        failed++;
        break; // not signed in → stop, retry later
      }

      if (!res.ok) {
        const message = (await res.json().catch(() => null))?.error ?? `HTTP ${res.status}`;
        if (canRetry(res, message)) {
          const last_error = `server-${res.status}`;
          await update(head.id, { attempts: head.attempts + 1, last_error });
          failed++;
          if (message === "Session revoked" && typeof window !== "undefined") {
            window.dispatchEvent(new Event("session-revoked"));
          }
          break; // the change itself was not refused → stop, retry later
        }
        // Refused for good. Drop it so the rest of the queue goes on, but report it with the
        // server's reason, not as an edit conflict.
        await remove(head.id);
        rejected++;
        opts.onRejected?.(head, String(message));
        continue;
      }

      const body = await res.json().catch(() => ({}));
      await remove(head.id);
      drained++;
      opts.onSuccess?.(head, body);
    }
  } finally {
    draining = false;
  }
  return { drained, conflicts, rejected, failed };
}

/** Whose session this browser has now; null when signed out. Throws without a clear answer. */
export async function signedInPerson(): Promise<number | null> {
  const res = await fetch("/api/me?fresh", {
    redirect: "manual", // to the login page
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (res.type === "opaqueredirect") return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json())?.personId ?? null;
}

export function useSyncEngine(opts?: {
  /** The signed-in person; nothing is sent without one. */
  personId?: number | null;
  setPendingCount?: (n: number) => void;
}) {
  const personId = opts?.personId ?? undefined;
  const qc = useQueryClient();
  const { online } = useOnlineState();
  const pathname = usePathname();

  // Drain on mount, when the connection is back and on every page change (so right after
  // signing in), then keep trying for what stayed queued.
  useEffect(() => {
    setOutboxPerson(personId);
    if (!online || personId === undefined) return;
    const refresh = (item: QueuedMutation) => {
      for (const key of [item.resource, "outbox", "dashboard", "car-state", "settlement"]) {
        qc.invalidateQueries({ queryKey: [key] });
      }
    };
    const options: DrainOptions = {
      onSuccess: refresh,
      onConflict: (item) => {
        refresh(item);
        // Toast is fired from a conflict listener in providers.tsx which has i18n context.
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("offline-conflict", { detail: item }));
        }
      },
      onRejected: (item, message) => {
        refresh(item);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("offline-rejected", { detail: { item, message } }));
        }
      },
    };
    const drain = () =>
      void withSendLock(async () => {
        if (!(await peek())) return;
        // Someone else may have signed in from another tab, or nobody is signed in any more.
        const me = await signedInPerson().catch(() => undefined);
        if (me === personId) await drainOutbox(options);
        else if (me === null) window.dispatchEvent(new Event("session-revoked"));
        else if (me !== undefined) await qc.invalidateQueries({ queryKey: ["me"] });
      });
    drain();
    const id = setInterval(drain, RETRY_INTERVAL_MS);
    return () => clearInterval(id);
  }, [online, pathname, personId, qc]);

  // Poll pending count so the badge stays up to date.
  useEffect(() => {
    if (!opts?.setPendingCount) return;
    let cancelled = false;
    const setPendingCount = opts.setPendingCount;
    const tick = async () => {
      const c = await count();
      if (!cancelled) setPendingCount(c);
    };
    tick();
    const id = setInterval(tick, 3000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [opts?.setPendingCount]);

  // Register Background Sync if available (Chrome/Edge only).
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then((reg) => {
      if ("sync" in reg) {
        (reg as any).sync.register("autodelen-mutations").catch(() => {
          /* unsupported */
        });
      }
    });
  }, []);
}

export async function pendingCount(): Promise<number> {
  return count();
}
