import { list } from "@/lib/offline/outbox";
import { pendingTrips } from "@/lib/offline/pending-trips";
import type { Trip } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useMe } from "./use-me";
import { usePeople } from "./use-people";
import { useCars } from "./use-vehicles";

/** Cache key of what is read from the queue on the device. */
export const OUTBOX_KEY = ["outbox"] as const;

/** New trips of the signed-in person that wait on this device to be sent. */
export function usePendingTrips(): Trip[] {
  const { data: me } = useMe();
  const { data: cars } = useCars();
  const { data: people } = usePeople();
  const personId = me?.personId ?? null;
  const { data: items } = useQuery({
    queryKey: [...OUTBOX_KEY, personId],
    enabled: personId !== null,
    // Read from the device, so it also works without a connection.
    networkMode: "always",
    queryFn: async () =>
      (await list()).filter((i) => i.person_id === undefined || i.person_id === personId),
  });
  return useMemo(() => pendingTrips(items ?? [], cars, people), [items, cars, people]);
}
