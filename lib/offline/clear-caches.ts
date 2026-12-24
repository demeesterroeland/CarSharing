/** Service worker caches (see next.config.ts) that hold what a signed-in person saw. */
const PERSONAL_CACHES = ["api-auth", "api-data", "pages", "pages-rsc"];

/** Forgets the signed-in person's data, so the next one on this device never gets to see it. */
export async function clearPersonalCaches(): Promise<void> {
  if (typeof caches === "undefined") return;
  await Promise.all(PERSONAL_CACHES.map((name) => caches.delete(name)));
}
