// @vitest-environment jsdom
import { clearAll, enqueue, list, setOutboxPerson } from "@/lib/offline/outbox";
import type { TripInput } from "@/types";
import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCreateTrip, useDeleteTrip, useTrips } from "../use-trips";
import { useLastCarState } from "../use-vehicle-state";

// New trips without an answer from the server wait on the device (#423).

const h = vi.hoisted(() => ({ online: false }));
vi.mock("@/hooks/use-me", () => ({ useMe: () => ({ data: { personId: 1 } }) }));
vi.mock("@/lib/offline/online-state", () => ({ useOnlineState: () => ({ online: h.online }) }));

const input: TripInput = {
  person_id: 1,
  car_id: 2,
  date: "2026-05-02",
  start_odometer: 100,
  end_odometer: 150,
} as TripInput;
const saved = {
  id: 9,
  client_id: null,
  person_id: 1,
  car_id: 2,
  date: "2026-05-01",
  start_odometer: 50,
  end_odometer: 100,
};

/** What the server answers to a new trip, or "down" when it cannot be reached. */
let onPost: () => Promise<Response>;
/** The answer for the car's last reading, or null when it cannot be reached. */
let lastState: unknown;
let client: QueryClient;

const setup = () =>
  renderHook(
    () => ({
      trips: useTrips(),
      create: useCreateTrip(),
      del: useDeleteTrip(),
      reading: useLastCarState(2),
    }),
    {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    }
  );
const down = () => Promise.reject(new TypeError("Failed to fetch"));

beforeEach(async () => {
  await clearAll();
  setOutboxPerson(1);
  h.online = false;
  lastState = null;
  onPost = down;
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (init?.method === "POST") return onPost();
    if (url === "/api/trips") return Promise.resolve(Response.json([saved]));
    if (url.includes("last-state"))
      return lastState ? Promise.resolve(Response.json(lastState)) : down();
    return Promise.resolve(Response.json([]));
  });
});
afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
});

describe("a new trip without a connection", () => {
  it("is queued and shown at once, also when the browser reports it is offline", async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.trips.data).toHaveLength(1));
    act(() => onlineManager.setOnline(false));
    const trip = await act(() => result.current.create.mutateAsync(input));
    expect(trip.id).toBeLessThan(0);
    await waitFor(() => expect(result.current.trips.data?.map((t) => t.id)).toEqual([trip.id, 9]));
    expect(await list()).toMatchObject([{ person_id: 1, resource: "trips", method: "POST" }]);
  });

  it("is queued when the browser says there is a connection", async () => {
    expect(navigator.onLine).toBe(true);
    const { result } = setup();
    await act(() => result.current.create.mutateAsync(input));
    expect(await list()).toHaveLength(1);
  });

  it("is still shown after reopening the app", async () => {
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: input,
      resource: "trips",
      client_id: "a",
    });
    const { result } = setup();
    await waitFor(() => expect(result.current.trips.data).toHaveLength(2));
  });

  it("is not queued when the server refuses it", async () => {
    onPost = async () => Response.json({ error: "Validation failed" }, { status: 400 });
    const { result } = setup();
    await waitFor(() => expect(result.current.trips.data).toHaveLength(1));
    await act(async () => {
      await expect(result.current.create.mutateAsync(input)).rejects.toThrow();
    });
    expect(await list()).toHaveLength(0);
    await waitFor(() => expect(result.current.trips.data).toHaveLength(1));
  });

  it.each([
    ["no session", 403, "Not authenticated"],
    ["an old security token", 403, "invalid_csrf"],
    ["too many requests", 429, "rate"],
    ["a server that restarts", 502, "Bad gateway"],
  ])("is queued on %s", async (_, status, error) => {
    onPost = async () => Response.json({ error }, { status });
    const { result } = setup();
    await act(() => result.current.create.mutateAsync(input));
    expect(await list()).toHaveLength(1);
  });

  it("is queued when the answer is the login page", async () => {
    onPost = async () =>
      Object.defineProperties(new Response("<html>"), {
        redirected: { value: true },
        url: { value: "http://localhost/login" },
      });
    const { result } = setup();
    await act(() => result.current.create.mutateAsync(input));
    expect(await list()).toHaveLength(1);
  });

  it("is not queued on an error in the server itself", async () => {
    onPost = async () => Response.json({ error: "Internal error" }, { status: 500 });
    const { result } = setup();
    await act(async () => {
      await expect(result.current.create.mutateAsync(input)).rejects.toThrow();
    });
    expect(await list()).toHaveLength(0);
  });

  it("can be deleted, which takes it out of the queue", async () => {
    const { result } = setup();
    const trip = await act(() => result.current.create.mutateAsync(input));
    await act(() => result.current.del.mutateAsync(trip.id));
    expect(await list()).toHaveLength(0);
    await waitFor(() => expect(result.current.trips.data?.map((t) => t.id)).toEqual([9]));
  });

  it("cannot be deleted from the queue once it was sent", async () => {
    const { result } = setup();
    await act(async () => {
      await expect(result.current.del.mutateAsync(-999)).rejects.toThrow();
    });
  });
});

describe("the reading a new trip starts from", () => {
  it("follows a waiting trip of the same car", async () => {
    lastState = { odometer: 100, location: null, source: "trip" };
    const { result } = setup();
    await waitFor(() => expect(result.current.reading.data?.odometer).toBe(100));
    await act(() => result.current.create.mutateAsync(input));
    await waitFor(() => expect(result.current.reading.data?.odometer).toBe(150));
  });

  it("comes from the known trips when the car's state cannot be asked", async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.reading.data?.odometer).toBe(100));
  });

  it("stays unknown with a connection until the server answers", async () => {
    h.online = true;
    const { result } = setup();
    await waitFor(() => expect(result.current.trips.data).toHaveLength(1));
    expect(result.current.reading.data).toBeUndefined();
  });

  // The fill-up form copies the reading whenever it changes, over what the user typed.
  it("is the same object as long as nothing changed", async () => {
    const { result, rerender } = setup();
    await act(() => result.current.create.mutateAsync(input));
    await waitFor(() => expect(result.current.reading.data?.odometer).toBe(150));
    const before = result.current.reading.data;
    rerender();
    expect(result.current.reading.data).toBe(before);
  });
});
