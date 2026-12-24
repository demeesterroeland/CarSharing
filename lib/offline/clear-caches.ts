/**
 * Service worker caches (see next.config.ts) that hold a person's data. The cached pages hold
 * none, and the next person needs them to open the app without a connection.
 */
const PERSONAL_CACHES = ["api-auth", "api-data"];

/** Forgets the signed-in person's data, so the next one on this device never gets to see it. */
export async function clearPersonalCaches(): Promise<void> {
  if (typeof caches === "undefined") return;
  await Promise.all(PERSONAL_CACHES.map((name) => caches.delete(name)));
}
