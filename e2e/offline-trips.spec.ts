import { expect, test, type Page } from "@playwright/test";
import { loginAndGetCsrf, makeApi } from "./helpers";

/** New trips can be entered without a connection and are sent once it is back (#423). */

type Trip = { id: number; car_short: string; start_odometer: number; end_odometer: number };
const waiting = (page: Page) => page.getByTitle(/weer online|back online/i);

async function enterTrip(page: Page, car: string, km: number): Promise<Trip> {
  await page.getByRole("button", { name: /rit toevoegen|add trip/i }).click();
  const form = page.locator("form");
  await form
    .getByRole("button", { name: new RegExp(`\\b${car}\\b`) })
    .first()
    .click();
  const start = form.locator('input[name="start_odometer"]');
  await expect(start).toHaveValue(/\d+/);
  const start_odometer = Number(await start.inputValue());
  const end_odometer = start_odometer + km;
  await form.locator('input[name="end_odometer"]').fill(String(end_odometer));
  await form.locator('button[type="submit"]').click();
  await expect(form).toBeHidden();
  return { id: 0, car_short: car, start_odometer, end_odometer };
}

test.describe("trips without a connection", () => {
  let before: Set<number>;
  const trips = async (page: Page) =>
    (await (await page.request.get("/api/trips")).json()) as Trip[];
  const added = async (page: Page) => (await trips(page)).filter((t) => !before.has(t.id));

  test.beforeEach(async ({ page }) => {
    await loginAndGetCsrf(page.request);
    before = new Set((await trips(page)).map((t) => t.id));
  });
  test.afterEach(async ({ page }) => {
    await page.context().setOffline(false);
    const api = makeApi(page.request, await loginAndGetCsrf(page.request));
    for (const t of await added(page)) await api.delete(`/api/trips/${t.id}`);
  });

  test("two trips in a row survive reopening the app and are saved once", async ({ page }) => {
    await page.goto("/trips");
    // The service worker has to control the page and hold its data before the connection goes.
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.reload();
    await page.waitForLoadState("networkidle");
    const cars = (await (await page.request.get("/api/vehicles")).json()) as { short: string }[];

    await page.context().setOffline(true);
    const first = await enterTrip(page, cars[0].short, 12);
    await expect(waiting(page)).toHaveCount(1);
    const second = await enterTrip(page, cars[0].short, 7);
    expect(second.start_odometer).toBe(first.end_odometer);

    await page.reload();
    await expect(waiting(page)).toHaveCount(2);
    // The saved trips are still there too.
    expect(await page.getByText(/^\d+ km$/).count()).toBeGreaterThan(4);

    await page.context().setOffline(false);
    await expect.poll(async () => (await added(page)).length, { timeout: 15_000 }).toBe(2);
    await expect(waiting(page)).toHaveCount(0);
    const readings = (await added(page)).map((t) => [t.start_odometer, t.end_odometer]);
    expect(readings.sort((a, b) => a[0] - b[0])).toEqual([
      [first.start_odometer, first.end_odometer],
      [second.start_odometer, second.end_odometer],
    ]);
  });

  test("a waiting trip can be deleted and is never sent", async ({ page }) => {
    await page.goto("/trips");
    await page.waitForLoadState("networkidle");
    const cars = (await (await page.request.get("/api/vehicles")).json()) as { short: string }[];
    await page.context().setOffline(true);
    await enterTrip(page, cars[0].short, 12);
    // With the keyboard: the message "not sent yet" can slide over the row during a click.
    await page
      .getByRole("button")
      .filter({ has: waiting(page) })
      .press("Enter");
    const form = page.locator("form");
    await expect(form.locator('input[name="end_odometer"]')).toBeDisabled();
    await form.getByRole("button", { name: /^(verwijderen|delete)$/i }).click();
    await expect(waiting(page)).toHaveCount(0);

    await page.context().setOffline(false);
    await page.goto("/trips");
    await page.waitForLoadState("networkidle");
    expect(await added(page)).toEqual([]);
  });

  test("an open form keeps its values when the connection comes back", async ({ page }) => {
    await page.goto("/trips");
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.context().setOffline(true);
    await page.getByRole("button", { name: /rit toevoegen|add trip/i }).click();
    const end = page.locator('form input[name="end_odometer"]');
    await end.fill("123456");
    await page.context().setOffline(false);
    await page.waitForTimeout(1500);
    await expect(end).toHaveValue("123456");
  });

  test("signing out removes the data kept for use without a connection", async ({ page }) => {
    await page.goto("/trips");
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.reload();
    await page.waitForLoadState("networkidle");
    const personal = () =>
      page.evaluate(async () => {
        const urls = [];
        for (const name of ["api-auth", "api-data"])
          for (const r of await (await caches.open(name)).keys())
            urls.push(new URL(r.url).pathname);
        return urls;
      });
    expect(await personal()).toEqual(expect.arrayContaining(["/api/me", "/api/trips"]));
    await page.getByRole("button", { name: /uitloggen|log ?out|sign out/i }).click();
    await page.waitForURL(/\/login/);
    await page.waitForLoadState("networkidle");
    // Not even the answer that nobody is signed in: the next person could get that one.
    await expect.poll(personal).toEqual([]);
  });
});
