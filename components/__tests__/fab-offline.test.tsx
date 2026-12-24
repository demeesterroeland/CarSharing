// @vitest-environment jsdom
import { t } from "@/lib/i18n";
import "@testing-library/jest-dom";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Fab, MultiFab } from "../fab";

const h = vi.hoisted(() => ({ error: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: h.error } }));
vi.mock("@/lib/offline/online-state", () => ({ useOnlineState: () => ({ online: false }) }));
afterEach(() => {
  cleanup();
  h.error.mockClear();
});

it("offers only the trip without a connection", async () => {
  const pick = vi.fn();
  render(<MultiFab onPick={pick} />);
  await userEvent.click(screen.getByRole("button", { name: t("fab.open_menu") }));
  await userEvent.click(screen.getByRole("button", { name: new RegExp(t("fab.fuel")) }));
  expect(pick).not.toHaveBeenCalled();
  expect(h.error).toHaveBeenCalledWith(t("offline.mutation_blocked"));
  await userEvent.click(screen.getByRole("button", { name: new RegExp(t("fab.trip")) }));
  expect(pick).toHaveBeenCalledWith("trip");
});

it("blocks a page's add button unless it works offline", async () => {
  const click = vi.fn();
  const { rerender } = render(<Fab onClick={click} label="add" />);
  await userEvent.click(screen.getByRole("button", { name: "add" }));
  expect(click).not.toHaveBeenCalled();
  rerender(<Fab onClick={click} label="add" worksOffline />);
  await userEvent.click(screen.getByRole("button", { name: "add" }));
  expect(click).toHaveBeenCalled();
});
