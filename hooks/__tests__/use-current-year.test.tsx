// @vitest-environment jsdom
import { useCurrentYear } from "@/hooks/use-current-year";
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Year() {
  return <p>{useCurrentYear()}</p>;
}

let root: Root | undefined;
afterEach(async () => {
  await act(async () => root?.unmount());
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

// Issue #399: a page built in 2026 and opened in 2027 did not match while hydrating.
it("hydrates with the year of the build, then shows the current year", async () => {
  vi.stubEnv("BUILD_YEAR", "2026");
  vi.useFakeTimers({ now: new Date("2027-01-02T12:00:00Z"), toFake: ["Date"] });
  const container = document.createElement("div");
  container.innerHTML = renderToString(<Year />);
  expect(container.textContent).toBe("2026");

  const errors: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(container, <Year />, { onRecoverableError: (e) => errors.push(e) });
  });
  expect(errors).toEqual([]);
  expect(container.textContent).toBe("2027");
});
