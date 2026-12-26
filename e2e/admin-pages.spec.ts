import { expect, test, type Page } from "@playwright/test";
import { loginAndGetSession } from "./helpers";

const ADMIN_PAGES = ["/admin", "/admin/settlement", "/admin/vehicles"];

// alice owns no car and is not an admin.
test("a member without rights leaves the admin pages without a refused request (#410)", async ({
  page,
}) => {
  await loginAndGetSession(page.request, "alice", "alice");
  const refused: string[] = [];
  page.on("response", (r) => {
    if (r.status() === 403) refused.push(r.url());
  });
  for (const path of ADMIN_PAGES) {
    await page.goto(path);
    await page.waitForURL((url) => url.pathname === "/");
    await page.waitForLoadState("networkidle");
  }
  expect(refused).toEqual([]);
});

for (const user of ["owner", "admin"]) {
  test(`old addresses lead to the cars page for ${user} (#401)`, async ({ page }) => {
    await loginAndGetSession(page.request, user, user);
    for (const path of ["/owner", "/admin/payout"]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      expect(new URL(page.url()).pathname).toBe("/admin/vehicles");
    }
  });
}

test("an admin page built last year shows the current year without an error (#399)", async ({
  page,
}) => {
  await loginAndGetSession(page.request, "admin", "admin");
  const nextYear = new Date().getFullYear() + 1;
  await page.clock.setFixedTime(new Date(`${nextYear}-01-02T12:00:00`));
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/admin/settings");
  await expect(page.getByText(`· ${nextYear}`)).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

const DUTCH =
  /\b(ritten|rit|tankbeurt(en)?|kost(en)?|eigen|anderen|eigenaar|brandstof|saldo|buiten afrekening|geen|coöp|betaald|jaar)\b/i;

// Names and places come from the data, so only look at the words of the app itself.
async function dutchWords(page: Page) {
  const text = await page.locator("[data-ptr-content]").innerText();
  return text.split("\n").filter((line) => DUTCH.test(line));
}

for (const user of ["owner", "admin"]) {
  test(`the dashboard, cars and settlement are in English for ${user} (#400)`, async ({ page }) => {
    await loginAndGetSession(page.request, user, user);
    await page.addInitScript(() => localStorage.setItem("carsharing_locale", "en"));
    for (const path of ["/", "/admin/vehicles", "/admin/settlement"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      if (path === "/admin/settlement") {
        const all = page.getByTestId("settlement-expand-all");
        if (await all.isVisible()) await all.click();
        const names = page.locator("button", { hasText: /^(Alice|Bob|Owner)/ });
        for (const name of await names.all()) await name.click();
      }
      expect(await dutchWords(page), path).toEqual([]);
    }
  });
}
