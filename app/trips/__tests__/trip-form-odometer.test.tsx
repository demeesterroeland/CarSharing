// @vitest-environment jsdom
import { t } from "@/lib/i18n";
import { ThemeProvider, type Theme } from "@/lib/theme-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TripForm } from "../trip-form";

// The odometer fields follow the chosen car, and a value typed by the user stays unless it
// cannot be right for the car (#395).

const h = vi.hoisted(() => ({
  requests: [] as { url: string; resolve: (v: unknown) => void; reject: (e: Error) => void }[],
}));

vi.mock("@/components/location-picker", () => ({ LocationPicker: () => null }));
vi.mock("@/hooks/use-people", () => ({
  usePeople: () => ({
    data: [
      { id: 1, first_name: "Test", last_name: "Driver", discount: 0, discount_long: 0, active: 1 },
    ],
  }),
}));
vi.mock("@/hooks/use-vehicles", () => ({
  useCars: () => ({
    data: [
      { id: 1, name: "Car A", short: "A", price_per_km: 0.3, active: 1 },
      { id: 2, name: "Car B", short: "B", price_per_km: 0.4, active: 1 },
    ],
  }),
}));
vi.mock("@/hooks/use-locked-years", () => ({ useYearLocked: () => () => false }));
vi.mock("@/hooks/use-me", () => ({
  useMe: () => ({ data: { personId: 1, shortName: "T", isAdmin: false } }),
}));
vi.mock("@/lib/offline/online-state", () => ({ useOnlineState: () => ({ online: true }) }));
vi.mock("@/lib/api/client", () => ({
  apiFetch: (url: string) =>
    new Promise((resolve, reject) => h.requests.push({ url, resolve, reject })),
}));

const submitted = vi.fn();
// Not a constant: the tests may run past midnight.
const today = () => new Date().toISOString().slice(0, 10);

const startEl = () => document.querySelector('input[name="start_odometer"]') as HTMLInputElement;
const endEl = () => document.querySelector('input[name="end_odometer"]') as HTMLInputElement;
const dateEl = () => document.querySelector('input[name="date"]') as HTMLInputElement;
const submitEl = () => document.querySelector('button[type="submit"]') as HTMLButtonElement;
// The paper theme shows the short name before the name.
const pickCar = (name: string) =>
  userEvent.click(screen.getByRole("button", { name: new RegExp(`${name}$`) }));
const tick = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));

/** Answers the latest open request for a car (and date) with its last reading. */
async function answer(carId: number, reading: number | null, date?: string) {
  const match = (r: (typeof h.requests)[number]) =>
    r.url.includes(`/vehicles/${carId}/last-state`) &&
    (date ? r.url.includes(`date=${date}`) : !r.url.includes("date="));
  const req = [...h.requests].reverse().find(match);
  if (!req)
    throw new Error(`no request for car ${carId} ${date ?? ""}: ${h.requests.map((r) => r.url)}`);
  await act(async () => {
    req.resolve(reading === null ? null : { odometer: reading, location: "x", source: "trip" });
  });
  await tick(); // react-query hands the data to the component a tick later
}

async function typeEnd(value: string) {
  await userEvent.click(endEl());
  await userEvent.keyboard("{Control>}a{/Control}");
  await userEvent.keyboard(value);
}

function renderForm(theme: Theme, props: Partial<Parameters<typeof TripForm>[0]> = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider initialTheme={theme}>
        <TripForm onSubmit={submitted} onCancel={() => {}} {...props} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  h.requests.length = 0;
  submitted.mockClear();
});
afterEach(cleanup);

describe.each(["mono", "paper"] as const)("TripForm odometer, %s theme (#395)", (theme) => {
  describe("suggestions follow the car", () => {
    it("starts with empty fields and no car", () => {
      renderForm(theme);
      expect(startEl().value).toBe("");
      expect(endEl().value).toBe("");
      expect(submitEl()).toBeDisabled();
    });

    it("fills start with the reading and end with the same value, as a suggestion", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      expect(startEl().value).toBe("1000");
      expect(endEl().value).toBe("1000");
      expect(endEl()).toHaveAttribute("data-suggestion", "true");
      expect(startEl()).not.toHaveAttribute("data-suggestion");
      expect(submitEl()).toBeDisabled(); // 0 km
    });

    it("moves both fields to the new car when nothing was typed", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await pickCar("Car B");
      await answer(2, 50);
      expect([startEl().value, endEl().value]).toEqual(["50", "50"]);
    });

    it("resets both to the new car even when the user typed, and keeps nothing meanwhile", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("1050");
      expect(endEl().value).toBe("1050");

      await pickCar("Car B");
      // The new reading has not arrived: nothing of car A may remain.
      expect([startEl().value, endEl().value]).toEqual(["", ""]);
      await answer(2, 50);
      expect([startEl().value, endEl().value]).toEqual(["50", "50"]);
      expect(endEl()).toHaveAttribute("data-suggestion", "true");
    });

    it("resets a typed start too", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await userEvent.clear(startEl());
      await userEvent.type(startEl(), "900");
      await pickCar("Car B");
      await answer(2, 50);
      expect([startEl().value, endEl().value]).toEqual(["50", "50"]);
    });

    it("leaves both empty when the new car's reading cannot be loaded", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await pickCar("Car B");
      const req = h.requests.find((r) => r.url.includes("/vehicles/2/"))!;
      await act(async () => req.reject(new Error("offline")));
      await tick();
      expect([startEl().value, endEl().value]).toEqual(["", ""]);
    });

    it("leaves both empty for a car without history", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await pickCar("Car B");
      await answer(2, null);
      expect([startEl().value, endEl().value]).toEqual(["", ""]);
    });

    it("keeps typing after a car without history", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, null);
      await userEvent.type(startEl(), "100");
      expect(endEl().value).toBe("100");
      await typeEnd("130");
      expect(submitEl()).toBeEnabled();
    });

    it("does not change anything when the selected car is chosen again", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("1050");
      await pickCar("Car A");
      expect([startEl().value, endEl().value]).toEqual(["1000", "1050"]);
    });

    it("uses the cached reading when going back to a car", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await pickCar("Car B");
      await answer(2, 50);
      await pickCar("Car A");
      await waitFor(() => expect([startEl().value, endEl().value]).toEqual(["1000", "1000"]));
    });
  });

  describe("typed values", () => {
    it("lets end follow start until the user types an end", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await userEvent.clear(startEl());
      await userEvent.type(startEl(), "900");
      expect(endEl().value).toBe("900");
      expect(endEl()).toHaveAttribute("data-suggestion", "true");

      await typeEnd("950");
      expect(endEl()).not.toHaveAttribute("data-suggestion");
      await userEvent.clear(startEl());
      await userEvent.type(startEl(), "920");
      expect(endEl().value).toBe("950");
    });

    it("keeps a start typed before the reading arrives", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await userEvent.type(startEl(), "900");
      await answer(1, 1000);
      expect(startEl().value).toBe("900");
      expect(endEl().value).toBe("900");
    });

    it("keeps an end typed before the reading arrives", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await typeEnd("1050");
      await answer(1, 1000);
      expect([startEl().value, endEl().value]).toEqual(["1000", "1050"]);
    });

    it("keeps only digits", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("1a0.5-6");
      expect(endEl().value).toBe("1056");
    });
  });

  describe("date in the past", () => {
    it("asks for no date today, and takes the reading on that date for a past date", async () => {
      renderForm(theme);
      await pickCar("Car A");
      expect(h.requests.at(-1)!.url).not.toContain("date=");
      await answer(1, 1000);

      fireEvent.change(dateEl(), { target: { value: "2026-01-10" } });
      await waitFor(() =>
        expect(
          h.requests.some((r) => r.url.includes("/vehicles/1/last-state?date=2026-01-10"))
        ).toBe(true)
      );
      await answer(1, 900, "2026-01-10");
      expect([startEl().value, endEl().value]).toEqual(["900", "900"]);
    });

    it("goes back to the latest reading for today", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      fireEvent.change(dateEl(), { target: { value: "2026-01-10" } });
      await answer(1, 900, "2026-01-10");
      fireEvent.change(dateEl(), { target: { value: today() } });
      await waitFor(() => expect([startEl().value, endEl().value]).toEqual(["1000", "1000"]));
    });

    it("drops today's suggestion while the past reading loads, and when it fails", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      fireEvent.change(dateEl(), { target: { value: "2026-01-10" } });
      await tick();
      expect([startEl().value, endEl().value]).toEqual(["", ""]);
      const req = h.requests.find((r) => r.url.includes("date=2026-01-10"))!;
      await act(async () => req.reject(new Error("offline")));
      await tick();
      expect([startEl().value, endEl().value]).toEqual(["", ""]);
    });

    it("keeps a typed start and end when the date changes", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await userEvent.clear(startEl());
      await userEvent.type(startEl(), "950");
      await typeEnd("980");
      fireEvent.change(dateEl(), { target: { value: "2026-01-10" } });
      await answer(1, 900, "2026-01-10");
      expect([startEl().value, endEl().value]).toEqual(["950", "980"]);
    });
  });

  describe("completing the last digits of end", () => {
    async function withStart(start: number) {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, start);
    }

    it("completes on leaving the field and shows the distance", async () => {
      await withStart(283153);
      await typeEnd("163");
      await userEvent.tab();
      expect(endEl().value).toBe("283163");
      expect(document.body).toHaveTextContent(/10\s*km/i);
      expect(submitEl()).toBeEnabled();
    });

    it("goes past a thousand and keeps a leading zero meaning", async () => {
      await withStart(283995);
      await typeEnd("010");
      await userEvent.tab();
      expect(endEl().value).toBe("284010");
    });

    it("completes on Enter", async () => {
      await withStart(283153);
      await typeEnd("163");
      await userEvent.keyboard("{Enter}");
      expect(endEl().value).toBe("283163");
    });

    it("never changes a full number", async () => {
      await withStart(283153);
      await typeEnd("283200");
      await userEvent.tab();
      expect(endEl().value).toBe("283200");
    });

    it("never changes a number above start, however short", async () => {
      await withStart(50);
      await typeEnd("120");
      await userEvent.tab();
      expect(endEl().value).toBe("120");
    });

    it("leaves digits equal to the end of start alone and says end must be higher", async () => {
      await withStart(283153);
      await typeEnd("153");
      await userEvent.tab();
      expect(endEl().value).toBe("153");
      expect(submitEl()).toBeDisabled();
      expect(screen.getByRole("alert")).toHaveTextContent(t("validation.end_gt_start"));
    });

    it("does not touch an end the user did not edit", async () => {
      await withStart(283153);
      await userEvent.click(endEl());
      await userEvent.tab();
      expect(endEl().value).toBe("283153");
    });

    it("selects the whole value on the first tap", async () => {
      await withStart(283153);
      await userEvent.click(endEl());
      expect([endEl().selectionStart, endEl().selectionEnd]).toEqual([0, 6]);
    });
  });

  describe("checks", () => {
    it("keeps save off, with a message, while end is not above start", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 5000);
      await typeEnd("4999");
      await userEvent.tab();
      expect(submitEl()).toBeDisabled();
      expect(screen.getByRole("alert")).toHaveTextContent(t("validation.end_gt_start"));
      await typeEnd("5001");
      await userEvent.tab();
      expect(submitEl()).toBeEnabled();
      expect(screen.queryByRole("alert")).toBeNull();
    });

    it("ties the message to the end field for screen readers", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      expect(endEl()).not.toHaveAttribute("aria-invalid", "true");
      await typeEnd("1000");
      await userEvent.tab();
      expect(endEl()).toHaveAttribute("aria-invalid", "true");
      expect(endEl()).toHaveAccessibleDescription(t("validation.end_gt_start"));
    });

    it("drops the message of a failed save once the last digits are completed", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 283153);
      await typeEnd("283100");
      fireEvent.submit(document.querySelector("form")!);
      await userEvent.tab();
      expect(await screen.findByRole("alert")).toBeInTheDocument();
      await tick();
      await typeEnd("163");
      await userEvent.tab();
      expect(endEl().value).toBe("283163");
      await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    });

    it("saves without asking up to 1,000 km", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("2000");
      await userEvent.click(submitEl());
      await waitFor(() => expect(submitted).toHaveBeenCalled());
      expect(submitted.mock.calls[0][0]).toMatchObject({
        start_odometer: 1000,
        end_odometer: 2000,
      });
      expect(screen.queryByRole("dialog", { name: t("form.km_over_limit_title") })).toBeNull();
    });

    it("asks to confirm above 1,000 km and saves only after confirming", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("2001");
      await userEvent.click(submitEl());

      const dialog = await screen.findByRole("dialog", { name: t("form.km_over_limit_title") });
      expect(dialog).toHaveTextContent("1001");
      expect(submitted).not.toHaveBeenCalled();
      await userEvent.click(
        within(dialog).getByRole("button", { name: t("form.km_over_limit_confirm") })
      );
      await waitFor(() => expect(submitted).toHaveBeenCalledOnce());
      expect(submitted.mock.calls[0][0]).toMatchObject({ end_odometer: 2001 });
    });

    it("saves once when the confirmation is tapped twice", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("2001");
      await userEvent.click(submitEl());
      const dialog = await screen.findByRole("dialog", { name: t("form.km_over_limit_title") });
      const yes = within(dialog).getByRole("button", { name: t("form.km_over_limit_confirm") });
      act(() => {
        yes.click();
        yes.click();
      });
      expect(submitted).toHaveBeenCalledOnce();
    });

    it("lets the user go back and edit instead", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      await typeEnd("2001");
      await userEvent.click(submitEl());
      const dialog = await screen.findByRole("dialog", { name: t("form.km_over_limit_title") });
      await userEvent.click(
        within(dialog).getByRole("button", { name: t("form.km_over_limit_back") })
      );
      await waitFor(() =>
        expect(screen.queryByRole("dialog", { name: t("form.km_over_limit_title") })).toBeNull()
      );
      expect(submitted).not.toHaveBeenCalled();
      expect(endEl().value).toBe("2001");
    });

    it("shows a note when start differs from the car's last reading, without blocking", async () => {
      renderForm(theme);
      await pickCar("Car A");
      await answer(1, 1000);
      expect(
        screen.queryByText(/niet gelogd|not logged|onder de laatste|below this car/)
      ).toBeNull();

      await userEvent.clear(startEl());
      await userEvent.type(startEl(), "1012");
      expect(screen.getByText(t("form.start_gap", { km: 12 }))).toBeInTheDocument();
      await typeEnd("1050");
      expect(submitEl()).toBeEnabled();

      await userEvent.clear(startEl());
      await userEvent.type(startEl(), "995");
      expect(screen.getByText(t("form.start_below_reading", { km: 5 }))).toBeInTheDocument();
    });
  });

  describe("editing an existing trip", () => {
    const existing = (start: number, end: number) => ({
      id: 7,
      person_id: 1,
      car_id: 1,
      date: "2026-01-02",
      start_odometer: start,
      end_odometer: end,
      location: null,
      gps_coords: null,
      parking: null,
    });

    it("never changes the readings, and does not even ask for the car's reading", async () => {
      renderForm(theme, { defaultValues: existing(900, 950) });
      await new Promise((r) => setTimeout(r, 30));
      expect(h.requests).toHaveLength(0);
      expect([startEl().value, endEl().value]).toEqual(["900", "950"]);
      expect(endEl()).not.toHaveAttribute("data-suggestion");
    });

    it("lets an old 0 km trip be saved with another field changed", async () => {
      renderForm(theme, { defaultValues: existing(300, 300) });
      expect(submitEl()).toBeEnabled();
      await userEvent.click(submitEl());
      await waitFor(() => expect(submitted).toHaveBeenCalled());
      expect(submitted.mock.calls[0][0]).toMatchObject({ start_odometer: 300, end_odometer: 300 });
    });

    it("requires end above start once an edit moves a reading", async () => {
      renderForm(theme, { defaultValues: existing(3000, 3000) });
      await typeEnd("3000");
      expect(submitEl()).toBeEnabled(); // same value, no change
      await typeEnd("2999");
      await userEvent.tab();
      expect(submitEl()).toBeDisabled();
      await typeEnd("3010");
      await userEvent.tab();
      expect(submitEl()).toBeEnabled();
    });

    it("does not ask to confirm an old trip over 1,000 km when its readings stay", async () => {
      renderForm(theme, { defaultValues: existing(1000, 3000) });
      await userEvent.click(submitEl());
      await waitFor(() => expect(submitted).toHaveBeenCalled());
    });
  });
});
