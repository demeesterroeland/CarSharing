import { apiFetch } from "@/lib/api/client";
import type { CarState } from "@/types";
import { useQuery } from "@tanstack/react-query";

/** The car's latest reading; with `onOrBefore` (YYYY-MM-DD) the latest on or before that date. */
export function useLastCarState(carId: number | undefined, onOrBefore?: string) {
  return useQuery<CarState | null>({
    queryKey: ["car-state", carId, onOrBefore ?? null],
    enabled: Boolean(carId),
    queryFn: () =>
      apiFetch<CarState | null>(
        `/api/vehicles/${carId}/last-state${onOrBefore ? `?date=${onOrBefore}` : ""}`
      ),
  });
}
