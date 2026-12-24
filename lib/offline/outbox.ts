import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export interface QueuedMutation {
  id: number;
  url: string;
  method: "POST" | "PUT" | "DELETE";
  body: unknown;
  headers?: Record<string, string>;
  resource: "trips" | "fuel-fillups" | "expenses" | "reservations";
  resource_id?: number | string;
  client_id?: string;
  expectedUpdatedAt?: string;
  /** Who queued it; absent when unknown (queued by an older version). */
  person_id?: number;
  queued_at: number;
  attempts: number;
  last_error?: string;
}

interface OutboxDB extends DBSchema {
  mutations: {
    key: number;
    value: QueuedMutation;
    indexes: { "by-queued_at": number };
  };
}

let currentPersonId: number | undefined;

/**
 * Sets who is signed in. New items are queued for this person, and `peek` and `count` skip the
 * items of other people, so a change is never sent with someone else's session.
 */
export function setOutboxPerson(personId: number | undefined): void {
  currentPersonId = personId;
}

function isOwn(item: QueuedMutation): boolean {
  return (
    currentPersonId === undefined ||
    item.person_id === undefined ||
    item.person_id === currentPersonId
  );
}

let dbPromise: Promise<IDBPDatabase<OutboxDB>> | null = null;

function db(): Promise<IDBPDatabase<OutboxDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OutboxDB>("autodelen-outbox", 1, {
      upgrade(d) {
        const store = d.createObjectStore("mutations", { keyPath: "id", autoIncrement: true });
        store.createIndex("by-queued_at", "queued_at");
      },
    });
  }
  return dbPromise;
}

export async function enqueue(
  item: Omit<QueuedMutation, "id" | "person_id" | "queued_at" | "attempts">
): Promise<number> {
  const d = await db();
  const id = await d.add("mutations", {
    ...item,
    person_id: currentPersonId,
    queued_at: Date.now(),
    attempts: 0,
  } as QueuedMutation);
  return id as number;
}

export async function peek(): Promise<QueuedMutation | undefined> {
  return (await list()).find(isOwn);
}

export async function list(): Promise<QueuedMutation[]> {
  const d = await db();
  return d.getAllFromIndex("mutations", "by-queued_at");
}

export async function remove(id: number): Promise<void> {
  const d = await db();
  await d.delete("mutations", id);
}

/** One user of the queue at a time, over all tabs: two tabs would send the same item twice. */
const LOCK_NAME = "autodelen-outbox";

/** Runs `send` when no other tab is sending. */
export async function withSendLock(send: () => Promise<unknown>): Promise<void> {
  if (!navigator.locks) return void (await send());
  await navigator.locks.request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
    if (lock) await send();
  });
}

/**
 * Takes an item out of the queue, after any sending in progress. False when it was gone,
 * because it was sent or refused.
 */
export async function removeUnsent(id: number): Promise<boolean> {
  const take = async () => {
    const d = await db();
    if (!(await d.get("mutations", id))) return false;
    await d.delete("mutations", id);
    return true;
  };
  return typeof navigator !== "undefined" && navigator.locks
    ? navigator.locks.request(LOCK_NAME, take)
    : take();
}

export async function update(id: number, patch: Partial<QueuedMutation>): Promise<void> {
  const d = await db();
  const cur = await d.get("mutations", id);
  if (!cur) return;
  await d.put("mutations", { ...cur, ...patch });
}

export async function count(): Promise<number> {
  return (await list()).filter(isOwn).length;
}

export async function clearAll(): Promise<void> {
  const d = await db();
  await d.clear("mutations");
  // Reset the db promise so next call re-opens (needed for test isolation with fake-indexeddb)
  dbPromise = null;
}
