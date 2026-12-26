import nextConfig from "@/next.config";
import { existsSync } from "fs";
import { expect, it } from "vitest";

// Issue #401: /owner and /admin/payout ended on a page that does not exist.
it("sends old addresses to an existing page", async () => {
  const redirects = await nextConfig.redirects!();
  expect(redirects.map((r) => r.source)).toEqual(["/owner", "/admin/payout"]);
  for (const { source, destination } of redirects) {
    expect(existsSync(`app${destination}/page.tsx`), `${source} -> ${destination}`).toBe(true);
  }
});
