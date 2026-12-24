// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

// A car's owner can change the driver of a saved trip or fill-up on their own car (#427).
const me = vi.hoisted(() => ({ personId: 3, shortName: "O", isAdmin: false }));
vi.mock("@/hooks/use-me", () => ({ useMe: () => ({ data: me }) }));
vi.mock("@/hooks/use-people", () => ({
  usePeople: () => ({
    data: [
      { id: 1, first_name: "Ann", last_name: "", active: 0 },
      { id: 2, first_name: "Ben", last_name: "", active: 1 },
      { id: 3, first_name: "Owen", last_name: "", active: 1 },
    ],
  }),
}));
vi.mock("@/hooks/use-vehicles", () => ({
  useCars: () => ({
    data: [
      { id: 1, name: "Car A", short: "A", price_per_km: 0.3, active: 1, owner_person_id: 3 },
      { id: 2, name: "Car B", short: "B", price_per_km: 0.4, active: 1, owner_person_id: 2 },
    ],
  }),
}));
vi.mock("@/lib/offline/online-state", () => ({ useOnlineState: () => ({ online: true }) }));
vi.mock("@/lib/api/client", () => ({ apiFetch: async () => null }));
vi.mock("@/components/location-picker", () => ({ LocationPicker: () => null }));

import { FuelForm } from "@/app/fuel/fuel-form";
import { TripForm } from "@/app/trips/trip-form";

const onSubmit = vi.fn();
const entries = {
  trip: { id: 7, date: "2026-12-01", start_odometer: 100, end_odometer: 150 },
  fuel: { id: 7, date: "2026-12-01", amount: 50, liters: 30 },
};

function open(form: "trip" | "fuel", entry: object) {
  const Form = (form === "trip" ? TripForm : FuelForm) as React.ComponentType<any>;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Form defaultValues={entry} onSubmit={onSubmit} onCancel={() => {}} />
    </QueryClientProvider>
  );
}
const driver = () =>
  screen.queryByRole("option", { name: "Ben" })?.closest("select") as HTMLSelectElement | undefined;
async function save() {
  await userEvent.click(document.querySelector('button[type="submit"]') as HTMLButtonElement);
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  return onSubmit.mock.calls[0][0];
}

Object.defineProperty(navigator, "geolocation", {
  configurable: true,
  value: { getCurrentPosition: () => {} },
});

afterEach(() => {
  cleanup();
  onSubmit.mockClear();
  me.personId = 3;
});

describe.each(["trip", "fuel"] as const)("driver of a saved %s", (form) => {
  const saved = { ...entries[form], person_id: 1, car_id: 1 };

  it("can be changed by the car's owner", async () => {
    open(form, saved);
    await userEvent.selectOptions(driver()!, "Ben");
    // The original driver stays in the list, also when no longer active.
    await userEvent.selectOptions(driver()!, "Ann");
    await userEvent.selectOptions(driver()!, "Ben");
    expect(await save()).toMatchObject({ person_id: 2, car_id: 1 });
  });

  it("goes back to the original on a car of someone else", async () => {
    open(form, { ...saved, person_id: 3 });
    await userEvent.selectOptions(driver()!, "Ben");
    await userEvent.click(screen.getByRole("button", { name: /Car B/ }));
    expect(driver()).toBeUndefined();
    expect(await save()).toMatchObject({ person_id: 3, car_id: 2 });
  });

  it("offers the owner only their own cars for someone else's entry", () => {
    open(form, saved);
    expect(screen.getByRole("button", { name: /Car A/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Car B/ })).toBeNull();
  });

  it("is locked for a member, and for a new entry", () => {
    me.personId = 1;
    open(form, saved);
    expect(driver()).toBeUndefined();
    cleanup();
    me.personId = 3;
    open(form, {});
    expect(driver()).toBeUndefined();
  });
});
