import { expect, test, type Page } from "@playwright/test";
import { loginAndGetCsrf, makeApi } from "./helpers";

/**
 * A change whose connection drops while it is being saved is queued on the device and
 * must reach the server once the connection is back (#418).
 */

// Requests must pass Playwright's routing, not a service worker.
test.use({ serviceWorkers: "block" });

type Expense = { id: number; description: string | null };

/** Fills in an expense and drops the connection at the moment it is sent. */
async function saveWhileConnectionDrops(page: Page, description: string) {
  await page.goto("/expenses");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /kost toevoegen|add cost|add expense/i }).click();
  const form = page.locator("form");
  const cars = (await (await page.request.get("/api/vehicles")).json()) as { short: string }[];
  await form
    .getByRole("button", { name: new RegExp(`\\b${cars[0].short}\\b`) })
    .first()
    .click();
  await form.locator('input[name="amount"]').fill("12.5");
  await form.locator('[name="description"]').fill(description);

  await page.route("**/api/expenses", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    await page.context().setOffline(true);
    await route.abort("internetdisconnected");
  });
  await form.locator('button[type="submit"]').click();
  await expect(page.getByRole("status").filter({ hasText: /1 (wachten|pending)/i })).toBeVisible({
    timeout: 10_000,
  });
  await page.unroute("**/api/expenses");
}

/** Ends the session, then brings the connection back: the server sends the change to /login. */
async function reconnectSignedOut(page: Page) {
  await page.context().clearCookies({ name: "carsharing_session" });
  const answered = page.waitForResponse(
    (r) => r.url().endsWith("/api/expenses") && r.request().method() === "POST"
  );
  await page.context().setOffline(false);
  expect((await answered).status()).toBe(307);
}

test.describe("offline queue", () => {
  let description: string;

  const saved = async (page: Page) =>
    ((await (await page.request.get("/api/expenses")).json()) as Expense[]).filter(
      (e) => e.description === description
    );

  test.beforeEach(async ({ page }) => {
    description = `E2E-Offline-${Date.now()}`;
    await loginAndGetCsrf(page.request);
  });

  test.afterEach(async ({ page }) => {
    await page.context().setOffline(false);
    const api = makeApi(page.request, await loginAndGetCsrf(page.request));
    for (const e of await saved(page)) await api.delete(`/api/expenses/${e.id}`);
  });

  test("a queued change is saved when the connection is back", async ({ page }) => {
    await saveWhileConnectionDrops(page, description);
    await page.context().setOffline(false);
    await expect.poll(async () => (await saved(page)).length, { timeout: 10_000 }).toBe(1);
  });

  test("a queued change survives an expired session and is saved after signing in", async ({
    page,
  }) => {
    await saveWhileConnectionDrops(page, description);
    await reconnectSignedOut(page);

    await page.goto("/login");
    await page.getByLabel(/naam|name/i).fill("alice");
    await page.locator("#login-password").fill("alice");
    await page.locator('button[type="submit"]').click();
    await page.waitForURL((u) => u.pathname === "/");
    await expect.poll(async () => (await saved(page)).length, { timeout: 10_000 }).toBe(1);
  });

  test("a queued change waits while someone else is signed in", async ({ page }) => {
    await saveWhileConnectionDrops(page, description);
    await reconnectSignedOut(page);
    await loginAndGetCsrf(page.request, "bob", "bob");
    const sent: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().endsWith("/api/expenses")) sent.push(r.url());
    });
    await page.goto("/expenses");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    expect(sent).toEqual([]);
    expect(await saved(page)).toHaveLength(0);

    await loginAndGetCsrf(page.request);
    await page.goto("/expenses");
    await expect.poll(async () => (await saved(page)).length, { timeout: 10_000 }).toBe(1);
  });
});
