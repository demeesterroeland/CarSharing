// @vitest-environment jsdom
import type { Trip } from "@/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useUpdateTrip } from "../use-trips";

vi.mock("@/hooks/use-me", () => ({ useMe: () => ({ data: { personId: 1 } }) }));

afterEach(() => vi.unstubAllGlobals());

it("puts the new amount in the list at once, together with the new car", async () => {
  const input = {
    person_id: 1,
    car_id: 1,
    date: "2026-05-01",
    start_odometer: 0,
    end_odometer: 100,
    location: null,
  };
  const client = new QueryClient();
  client.setQueryData<Partial<Trip>[]>(["trips"], [{ ...input, id: 5, km: 100, amount: 20 }]);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ ok: true, km: 100, amount: 50 }))
  );
  const { result } = renderHook(() => useUpdateTrip(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  await act(() => result.current.mutateAsync({ ...input, id: 5, car_id: 2 }));
  expect(client.getQueryData<Trip[]>(["trips"])?.[0]).toMatchObject({ car_id: 2, amount: 50 });
});
