// @vitest-environment node
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAll, count, enqueue, list, setOutboxPerson } from "./outbox";
import { drainOutbox, signedInPerson } from "./sync-engine";

function makeFetcher(responses: Array<{ status: number; body?: unknown }>) {
  let i = 0;
  return vi.fn(async () => {
    const r = responses[i++] ?? { status: 200, body: { ok: true } };
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
  });
}

describe("drainOutbox", () => {
  beforeEach(async () => {
    await clearAll();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    setOutboxPerson(undefined);
  });

  it("drains all items on success in FIFO order", async () => {
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: { a: 1 },
      resource: "trips",
      client_id: "u-1",
    });
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: { a: 2 },
      resource: "trips",
      client_id: "u-2",
    });
    const fetcher = makeFetcher([{ status: 201 }, { status: 201 }]);
    const onSuccess = vi.fn();
    const result = await drainOutbox({ fetch: fetcher, onSuccess });
    expect(result.drained).toBe(2);
    expect(await list()).toHaveLength(0);
    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/api/trips"),
      expect.objectContaining({ method: "POST", body: JSON.stringify({ a: 1 }) })
    );
  });

  it("stops draining on 5xx and leaves item in queue with incremented attempts", async () => {
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: { a: 1 },
      resource: "trips",
      client_id: "u-1",
    });
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: { a: 2 },
      resource: "trips",
      client_id: "u-2",
    });
    const fetcher = makeFetcher([{ status: 500 }]);
    const result = await drainOutbox({ fetch: fetcher });
    expect(result.drained).toBe(0);
    const items = await list();
    expect(items).toHaveLength(2);
    expect(items[0].attempts).toBe(1);
  });

  it("drops an item on 409 conflict and continues", async () => {
    await enqueue({
      url: "/api/trips/5",
      method: "PUT",
      body: {},
      resource: "trips",
      resource_id: 5,
      expectedUpdatedAt: "old",
    });
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: {},
      resource: "trips",
      client_id: "u-2",
    });
    const fetcher = makeFetcher([{ status: 409 }, { status: 201 }]);
    const onConflict = vi.fn();
    const result = await drainOutbox({ fetch: fetcher, onConflict });
    expect(result.drained).toBe(1);
    expect(result.conflicts).toBe(1);
    expect(onConflict).toHaveBeenCalled();
    expect(await list()).toHaveLength(0);
  });

  it("reports an item the server rejects with its message, drops it and continues", async () => {
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: { date: "2026-03-01", start_odometer: 100, end_odometer: 100 },
      resource: "trips",
      client_id: "u-1",
    });
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: { date: "2026-03-02", start_odometer: 100, end_odometer: 150 },
      resource: "trips",
      client_id: "u-2",
    });
    const fetcher = makeFetcher([
      { status: 400, body: { error: "Validation failed" } },
      { status: 201 },
    ]);
    const onRejected = vi.fn();
    const onConflict = vi.fn();
    const result = await drainOutbox({ fetch: fetcher, onRejected, onConflict });
    expect(result).toMatchObject({ drained: 1, rejected: 1, conflicts: 0 });
    expect(onRejected).toHaveBeenCalledOnce();
    expect(onRejected.mock.calls[0][0].client_id).toBe("u-1");
    expect(onRejected.mock.calls[0][1]).toBe("Validation failed");
    expect(onConflict).not.toHaveBeenCalled();
    expect(await list()).toHaveLength(0);
  });

  it("still reports a rejection whose body is not JSON", async () => {
    await enqueue({ url: "/api/trips", method: "POST", body: {}, resource: "trips" });
    const fetcher = vi.fn(async () => new Response("<html>nope</html>", { status: 403 }));
    const onRejected = vi.fn();
    const result = await drainOutbox({ fetch: fetcher, onRejected });
    expect(result.rejected).toBe(1);
    expect(onRejected).toHaveBeenCalledWith(expect.anything(), "HTTP 403");
  });

  it("aborts cleanly when network fails (offline mid-drain)", async () => {
    await enqueue({
      url: "/api/trips",
      method: "POST",
      body: {},
      resource: "trips",
      client_id: "u",
    });
    const fetcher = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const result = await drainOutbox({ fetch: fetcher });
    expect(result.drained).toBe(0);
    expect((await list()).length).toBe(1);
  });

  const trip = { url: "/api/trips", method: "POST", body: {}, resource: "trips" } as const;

  it("sends the current security token, not one from when the item was queued", async () => {
    await enqueue({ ...trip, headers: { "x-csrf-token": "old" } });
    vi.stubGlobal("document", { cookie: "a=b; csrf-token=abc123" });
    const fetcher = makeFetcher([{ status: 201 }]);
    await drainOutbox({ fetch: fetcher });
    expect(fetcher).toHaveBeenCalledWith(
      "/api/trips",
      expect.objectContaining({ headers: expect.objectContaining({ "x-csrf-token": "abc123" }) })
    );
  });

  it.each([
    [401, "unauthenticated"],
    [403, "invalid_csrf"],
    [403, "Session revoked"],
    [403, "Not authenticated"],
    [408, "Request timeout"],
    [429, "Too many requests"],
  ])("keeps everything on %i %s: the change itself was not refused", async (status, error) => {
    await enqueue({ ...trip, client_id: "u-1" });
    await enqueue({ ...trip, client_id: "u-2" });
    const fetcher = makeFetcher([{ status, body: { error } }]);
    const onRejected = vi.fn();
    const result = await drainOutbox({ fetch: fetcher, onRejected });
    expect(result).toMatchObject({ drained: 0, rejected: 0, failed: 1 });
    expect(onRejected).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledOnce();
    expect((await list()).map((m) => m.client_id)).toEqual(["u-1", "u-2"]);
  });

  it("keeps an item when the server redirects to the login page", async () => {
    await enqueue(trip);
    // What a browser returns for a redirect with `redirect: "manual"`.
    const fetcher = vi.fn(
      async () => ({ type: "opaqueredirect", status: 0, ok: false }) as Response
    );
    const onSuccess = vi.fn();
    const result = await drainOutbox({ fetch: fetcher, onSuccess });
    expect(fetcher).toHaveBeenCalledWith(
      "/api/trips",
      expect.objectContaining({ redirect: "manual" })
    );
    expect(result).toMatchObject({ drained: 0, failed: 1 });
    expect(onSuccess).not.toHaveBeenCalled();
    expect(await list()).toHaveLength(1);
  });

  it("still drops a change the user may not make", async () => {
    await enqueue(trip);
    const fetcher = makeFetcher([
      { status: 403, body: { error: "Not allowed to edit this record" } },
    ]);
    const result = await drainOutbox({ fetch: fetcher });
    expect(result.rejected).toBe(1);
    expect(await list()).toHaveLength(0);
  });

  it("leaves the changes of another person queued until that person is signed in", async () => {
    setOutboxPerson(1);
    await enqueue({ ...trip, client_id: "alice" });
    setOutboxPerson(2);
    await enqueue({ ...trip, client_id: "bob" });
    expect(await count()).toBe(1);

    expect(await drainOutbox({ fetch: makeFetcher([{ status: 201 }]) })).toMatchObject({
      drained: 1,
    });
    expect((await list()).map((m) => m.client_id)).toEqual(["alice"]);

    setOutboxPerson(1);
    expect(await drainOutbox({ fetch: makeFetcher([{ status: 201 }]) })).toMatchObject({
      drained: 1,
    });
    expect(await list()).toHaveLength(0);
  });

  it("still sends changes queued before their person was recorded", async () => {
    await enqueue(trip);
    setOutboxPerson(2);
    expect((await drainOutbox({ fetch: makeFetcher([{ status: 201 }]) })).drained).toBe(1);
  });
});

describe("signedInPerson", () => {
  afterEach(() => vi.unstubAllGlobals());
  const answer = (res: unknown) => vi.stubGlobal("fetch", async () => res);

  it("names the person, or null when signed out", async () => {
    answer(Response.json({ personId: 3 }));
    expect(await signedInPerson()).toBe(3);
    answer(Response.json(null));
    expect(await signedInPerson()).toBeNull();
    answer({ type: "opaqueredirect", ok: false, status: 0 });
    expect(await signedInPerson()).toBeNull();
  });

  it.each([403, 408, 429, 502])("does not take a %s for signed out", async (status) => {
    answer(Response.json({ error: "x" }, { status }));
    await expect(signedInPerson()).rejects.toThrow();
  });
});
