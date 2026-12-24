// @vitest-environment jsdom
import { t } from "@/lib/i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// An entry in a locked year can only be read, and nothing can be added to that year (#429).
const me = vi.hoisted(() => ({ personId: 3, shortName: "O", isAdmin: true }));
vi.mock("@/hooks/use-me", () => ({ useMe: () => ({ data: me }) }));
vi.mock("@/hooks/use-locked-years", () => ({
  useYearLocked: () => (year: unknown) => String(year).startsWith("2025"),
}));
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

import { ExpenseForm } from "@/app/expenses/expense-form";
import { FuelForm } from "@/app/fuel/fuel-form";
import { TripForm } from "@/app/trips/trip-form";

const onSubmit = vi.fn();
const entries = {
  trip: { id: 7, date: "2026-12-01", start_odometer: 100, end_odometer: 150 },
  fuel: { id: 7, date: "2026-12-01", amount: 50, liters: 30 },
  expense: { id: 7, date: "2026-12-01", amount: 20 },
};

function open(form: keyof typeof entries, entry: object, props: object = {}) {
  const Form = { trip: TripForm, fuel: FuelForm, expense: ExpenseForm }[
    form
  ] as React.ComponentType<any>;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Form
        defaultValues={entry}
        onSubmit={onSubmit}
        onCancel={() => {}}
        onDelete={() => {}}
        {...props}
      />
    </QueryClientProvider>
  );
}
const submit = () => document.querySelector('button[type="submit"]') as HTMLButtonElement | null;
const hint = () => screen.queryByText(new RegExp(t("form.year_locked_hint")));
const remove = () => screen.queryByRole("button", { name: new RegExp(t("action.delete"), "i") });

afterEach(cleanup);

describe.each(["trip", "fuel", "expense"] as const)("%s form", (form) => {
  const entry = { ...entries[form], person_id: 1, car_id: 1 };

  it("only shows an entry in a locked year, also to an admin", () => {
    open(form, { ...entry, date: "2025-12-01" });
    expect(hint()).toBeInTheDocument();
    expect(document.querySelector("fieldset")).toBeDisabled();
    expect(submit()).toBeNull();
    expect(remove()).toBeNull();
  });

  it("can't move an entry into a locked year", () => {
    open(form, entry);
    expect(hint()).toBeNull();
    expect(remove()).toBeInTheDocument();
    expect(submit()).toBeEnabled();
    const date = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(date, { target: { value: "2025-12-01" } });
    expect(hint()).toBeInTheDocument();
    expect(submit()).toBeDisabled();
  });
});
