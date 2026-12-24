import { ApiError, apiFetch } from "@/lib/api/client";
import { useQuery } from "@tanstack/react-query";

export interface Me {
  personId: number | null;
  shortName: string | null;
  isAdmin: boolean;
  isOwner: boolean;
  isCloaked: boolean;
  themePreference: "paper" | "mono" | null;
  /** Whether a mail transport is configured server-side (drives send-vs-copy invite). */
  mailEnabled: boolean;
}

export function useMe() {
  return useQuery<Me | null>({
    queryKey: ["me"],
    queryFn: () =>
      apiFetch<Me>("/api/me").catch((err) => {
        // Signed out. Any other error, such as a restarting server, says nothing about that.
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }),
    // Short stale window + refetch on mount/focus so a server-side session
    // revocation (#284) is noticed promptly — on the next navigation or when the
    // user returns to the tab — and the SessionGuard can act on the null result.
    staleTime: 30 * 1000,
    // Without a connection the service worker may still know the answer.
    networkMode: "offlineFirst",
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}
