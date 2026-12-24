import { apiFetch } from "@/lib/api/client";
import { useQuery } from "@tanstack/react-query";

export const LOCKED_YEARS_KEY = ["settlement", "locked-years"];

/**
 * Tells whether a date is in a locked year. False while unknown, e.g. offline: the server
 * checks it anyway.
 */
export function useYearLocked(): (year: number | string | null | undefined) => boolean {
  const { data } = useQuery<number[]>({
    queryKey: LOCKED_YEARS_KEY,
    networkMode: "offlineFirst",
    queryFn: () => apiFetch<number[]>("/api/settlement/locked-years"),
  });
  return (year) => (data ?? []).includes(Number(String(year ?? "").slice(0, 4)));
}
