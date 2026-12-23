import { apiFetch } from "@/lib/api/client";
import type { SettlementResult } from "@/types";
import { useQuery } from "@tanstack/react-query";

// The route only allows owners and admins; pass `enabled: false` for anyone else.
export function useSettlement(year: number, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery<SettlementResult>({
    queryKey: ["settlement", year],
    queryFn: () => apiFetch<SettlementResult>(`/api/settlement/${year}`),
    enabled,
  });
}
