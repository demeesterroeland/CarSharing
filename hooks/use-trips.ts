"use client";
import { apiFetch, isLoginPage, saveError, toApiError } from "@/lib/api/client";
import { t } from "@/lib/i18n";
import {
  applyCreate,
  applyDelete,
  applyUpdate,
  replaceCreate,
  rollbackCreate,
} from "@/lib/offline/optimistic";
import { enqueue, removeUnsent } from "@/lib/offline/outbox";
import { isPendingId, mergePendingTrips } from "@/lib/offline/pending-trips";
import { canRetry } from "@/lib/offline/sync-engine";
import { newUuid } from "@/lib/offline/uuid";
import type { Trip, TripInput } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { OUTBOX_KEY, usePendingTrips } from "./use-pending-trips";

const QUERY_KEY = "trips";
const PATH = "/api/trips";
const INVALIDATE = [["dashboard"], ["car-state"]];

/** After this long without an answer a new trip goes into the queue. */
const SAVE_TIMEOUT_MS = 10 * 1000;

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: [QUERY_KEY] });
  for (const k of INVALIDATE) qc.invalidateQueries({ queryKey: k });
}

/** All trips, including the ones that wait on this device to be sent. */
export function useTrips() {
  const query = useQuery<Trip[]>({
    queryKey: [QUERY_KEY],
    // Without a connection the service worker may still know the answer.
    networkMode: "offlineFirst",
    queryFn: () => apiFetch<Trip[]>(PATH),
  });
  const pending = usePendingTrips();
  const saved = query.data;
  const data = useMemo(
    () => (saved || pending.length > 0 ? mergePendingTrips(saved ?? [], pending) : undefined),
    [saved, pending]
  );
  return { data, isLoading: query.isLoading };
}

/** Saves a new trip; when the server cannot judge it now, it is queued and gets a negative id. */
export function useCreateTrip() {
  const qc = useQueryClient();
  return useMutation<Trip, Error, TripInput>({
    networkMode: "always", // the default holds the save back until there is a connection
    mutationFn: async (input: TripInput): Promise<Trip> => {
      const client_id = newUuid();
      const optimistic: Trip = {
        id: -Date.now(),
        client_id,
        person_id: input.person_id,
        car_id: input.car_id,
        date: input.date,
        start_odometer: input.start_odometer,
        end_odometer: input.end_odometer,
        km: input.end_odometer - input.start_odometer,
        amount: 0,
        location: input.location ?? null,
        gps_coords: input.gps_coords ?? null,
        parking: input.parking ?? null,
        updated_at: new Date().toISOString(),
      };
      applyCreate<Trip>(qc, [QUERY_KEY], optimistic);

      let refused: Error | null = null;
      try {
        const res = await fetch(PATH, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": document.cookie.match(/csrf-token=([^;]+)/)?.[1] ?? "",
          },
          body: JSON.stringify({ ...input, client_id }),
          signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
        });
        if (isLoginPage(res)) throw new Error("Signed out");
        if (!res.ok) {
          const error = await toApiError(res);
          // An error in the server itself is not queued: it would hold up the queue.
          if (res.status === 500 || !canRetry(res, error.message)) refused = error;
          throw error;
        }
        const server = (await res.json()) as Trip;
        replaceCreate<Trip>(qc, [QUERY_KEY], client_id, server);
        invalidateAll(qc);
        return server;
      } catch {
        try {
          if (refused) throw refused;
          // No connection, whatever the browser says, no session or a server that restarts.
          // The server may have saved it already; it recognises client_id on the next try.
          const id = await enqueue({
            url: PATH,
            method: "POST",
            body: { ...input, client_id },
            resource: "trips",
            client_id,
          });
          await qc.invalidateQueries({ queryKey: OUTBOX_KEY });
          return { ...optimistic, id: -id };
        } catch (e) {
          throw saveError(e, "Failed to create trip");
        } finally {
          rollbackCreate<Trip>(qc, [QUERY_KEY], client_id);
        }
      }
    },
  });
}

export function useUpdateTrip() {
  const qc = useQueryClient();
  return useMutation<unknown, Error, TripInput & { id: number }>({
    mutationFn: async ({ id, ...input }) => {
      const existing = qc.getQueryData<Trip[]>([QUERY_KEY])?.find((t) => t.id === id);
      applyUpdate<Trip>(qc, [QUERY_KEY], id, input as Partial<Trip>);

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
          "x-csrf-token": document.cookie.match(/csrf-token=([^;]+)/)?.[1] ?? "",
        };
        if (existing?.updated_at) headers["X-Expected-Updated-At"] = existing.updated_at;
        const res = await fetch(`${PATH}/${id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(input),
        });
        if (!res.ok) throw await toApiError(res);
        const { km, amount } = (await res.json()) as Pick<Trip, "km" | "amount">;
        // The form works out a new amount from these, so they must belong to the new car and driver.
        applyUpdate<Trip>(qc, [QUERY_KEY], id, { km, amount });
        invalidateAll(qc);
        return {};
      } catch (e) {
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          await enqueue({
            url: `${PATH}/${id}`,
            method: "PUT",
            body: input,
            resource: "trips",
            resource_id: id,
            expectedUpdatedAt: existing?.updated_at,
          });
          return {};
        }
        // rollback: re-apply the old values
        if (existing) applyUpdate<Trip>(qc, [QUERY_KEY], id, existing);
        if (e instanceof Error && e.message === "HTTP 403")
          throw new Error("No permission to update this record");
        throw saveError(e, "Failed to update trip");
      }
    },
  });
}

export function useDeleteTrip() {
  const qc = useQueryClient();
  return useMutation<unknown, Error, number>({
    networkMode: "always",
    mutationFn: async (id: number) => {
      if (isPendingId(id)) {
        const removed = await removeUnsent(-id);
        await qc.invalidateQueries({ queryKey: OUTBOX_KEY });
        if (removed) return {};
        invalidateAll(qc);
        throw new Error(t("offline.already_sent"));
      }
      applyDelete<Trip>(qc, [QUERY_KEY], id);

      try {
        const res = await fetch(`${PATH}/${id}`, {
          method: "DELETE",
          headers: {
            "x-csrf-token": document.cookie.match(/csrf-token=([^;]+)/)?.[1] ?? "",
          },
        });
        if (!res.ok) throw await toApiError(res);
        invalidateAll(qc);
        return res.json();
      } catch (e) {
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          await enqueue({
            url: `${PATH}/${id}`,
            method: "DELETE",
            body: null,
            resource: "trips",
            resource_id: id,
          });
          return {};
        }
        invalidateAll(qc); // re-fetch to restore
        if (e instanceof Error && e.message === "HTTP 403")
          throw new Error("No permission to delete this record");
        throw saveError(e, "Failed to delete trip");
      }
    },
  });
}
