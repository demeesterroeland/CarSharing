import { apiFetch } from "@/lib/api/client";
import { useOnlineState } from "@/lib/offline/online-state";
import { withLocalTrips } from "@/lib/offline/pending-trips";
import type { CarState, Trip } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { usePendingTrips } from "./use-pending-trips";

/**
 * The car's latest reading; with `onOrBefore` (YYYY-MM-DD) the latest on or before that date.
 * Counts trips that wait to be sent and, without a connection, the trips this device knows.
 */
export function useLastCarState(
  carId: number | undefined,
  onOrBefore?: string
): { data: CarState | null | undefined } {
  const { online } = useOnlineState();
  const pending = usePendingTrips();
  const { data: state } = useQuery<CarState | null>({
    queryKey: ["car-state", carId, onOrBefore ?? null],
    enabled: Boolean(carId),
    // Asks once without a connection too: the service worker may have an answer.
    networkMode: "offlineFirst",
    queryFn: () =>
      apiFetch<CarState | null>(
        `/api/vehicles/${carId}/last-state${onOrBefore ? `?date=${onOrBefore}` : ""}`
      ),
  });
  const { data: saved } = useQuery<Trip[]>({
    queryKey: ["trips"],
    enabled: Boolean(carId) && !online,
    networkMode: "offlineFirst",
    queryFn: () => apiFetch<Trip[]>("/api/trips"),
  });
  const data = useMemo(() => {
    // Online and still loading: no suggestion yet, rather than one that changes.
    if (!carId || (online && state === undefined)) return undefined;
    const local = online ? pending : [...pending, ...(saved ?? [])];
    return withLocalTrips(state, local, carId, onOrBefore);
  }, [carId, onOrBefore, online, state, pending, saved]);
  return { data };
}
