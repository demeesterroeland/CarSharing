// @vitest-environment jsdom
import { t } from "@/lib/i18n";
import { fmtMoney } from "@/lib/theme-tokens";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TripForm } from "../trip-form";

// The location address must be what the user sees, whatever the order of GPS,
// choosing a car, typing and clicking the map (#396).

const h = vi.hoisted(() => {
  const lastState: Record<number, { resolve: (v: unknown) => void; promise: Promise<unknown> }> =
    {};
  // The car's last state may be asked for before or after the test answers it.
  const deferredFor = (carId: number) => {
    if (!lastState[carId]) {
      let resolve!: (v: unknown) => void;
      const promise = new Promise((r) => (resolve = r));
      lastState[carId] = { resolve, promise };
    }
    return lastState[carId];
  };
  return { maps: [] as any[], lastState, deferredFor };
});

vi.mock("leaflet", () => {
  const map = () => {
    const m: any = { handlers: {} };
    m.setView = () => m;
    m.on = (name: string, fn: any) => (m.handlers[name] = fn);
    m.remove = vi.fn();
    m.invalidateSize = vi.fn();
    h.maps.push(m);
    return m;
  };
  const marker = () => {
    const m: any = {};
    m.addTo = () => m;
    m.on = vi.fn();
    m.setLatLng = vi.fn();
    m.remove = vi.fn();
    return m;
  };
  const layer = () => ({ addTo: vi.fn() });
  return { map, marker, divIcon: vi.fn(), tileLayer: layer, control: { zoom: layer } };
});

vi.mock("@/hooks/use-people", () => ({
  usePeople: () => ({
    data: [
      { id: 1, first_name: "Test", last_name: "Driver", discount: 0, discount_long: 0, active: 1 },
      { id: 2, first_name: "Other", last_name: "Driver", discount: 0, discount_long: 0, active: 1 },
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
vi.mock("@/hooks/use-me", () => ({
  useMe: () => ({ data: { personId: 1, shortName: "T", isAdmin: false } }),
}));
vi.mock("@/lib/offline/online-state", () => ({ useOnlineState: () => ({ online: true }) }));
vi.mock("@/lib/api/client", () => ({
  apiFetch: (url: string) => {
    const id = Number(/vehicles\/(\d+)\/last-state/.exec(url)?.[1]);
    return h.deferredFor(id).promise;
  },
}));

let answerGps: (lat: number, lng: number) => void;
const submitted = vi.fn();

// Answers the car's last-state request and waits until the form has processed
// it (react-query hands the data to the component a tick later).
async function answerLastState(carId: number, odometer: number, location: string | null) {
  await act(async () => {
    h.deferredFor(carId).resolve({ odometer, location, source: "trip" });
  });
  await waitFor(() =>
    expect((document.querySelector('input[name="start_odometer"]') as HTMLInputElement).value).toBe(
      String(odometer)
    )
  );
}

function renderForm(props: Partial<Parameters<typeof TripForm>[0]> = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TripForm onSubmit={submitted} onCancel={() => {}} {...props} />
    </QueryClientProvider>
  );
}

const addressInput = () =>
  screen.getByPlaceholderText(t("form.location_placeholder")) as HTMLInputElement;

async function save() {
  const submit = document.querySelector('button[type="submit"]') as HTMLButtonElement;
  await waitFor(() => expect(submit).toBeEnabled());
  await userEvent.click(submit);
  await waitFor(() => expect(submitted).toHaveBeenCalled());
  return submitted.mock.calls[0][0];
}

async function setEndKm(km: number) {
  const end = document.querySelector('input[name="end_odometer"]') as HTMLInputElement;
  fireEvent.change(end, { target: { value: String(km) } });
}

beforeEach(() => {
  h.maps.length = 0;
  for (const k of Object.keys(h.lastState)) delete h.lastState[Number(k)];
  submitted.mockClear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const lat = new URL(url).searchParams.get("lat");
      return new Response(JSON.stringify({ address: { road: `Street ${lat}` } }));
    })
  );
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: {
      getCurrentPosition: (ok: any) =>
        (answerGps = (latitude, longitude) => ok({ coords: { latitude, longitude } })),
    },
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("TripForm location (#396)", () => {
  it("keeps the GPS address when a car is chosen afterwards", async () => {
    renderForm();
    await act(async () => answerGps(51.2, 4.5));
    expect(await screen.findByDisplayValue("Street 51.2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await setEndKm(1050);

    expect(addressInput().value).toBe("Street 51.2");
    const data = await save();
    expect(data.location).toBe("Street 51.2");
    expect(data.gps_coords).toBe("51.200000, 4.500000");
    expect(data.car_id).toBe(2);
  });

  it("keeps the GPS address when the car's last state arrives first", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await act(async () => answerGps(51.2, 4.5));
    expect(await screen.findByDisplayValue("Street 51.2")).toBeInTheDocument();
    await setEndKm(1050);

    const data = await save();
    expect(data.location).toBe("Street 51.2");
    expect(data.gps_coords).toBe("51.200000, 4.500000");
  });

  it("does not use the car's last location when there is no GPS address", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await setEndKm(1050);

    expect(addressInput().value).toBe("");
    const data = await save();
    expect(data.location).toBeNull();
    expect(data.gps_coords).toBeNull();
  });

  it("keeps the address when switching from one car to another and back", async () => {
    renderForm();
    await act(async () => answerGps(51.2, 4.5));
    await screen.findByDisplayValue("Street 51.2");

    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Garage B");
    await userEvent.click(screen.getByRole("button", { name: "Car A" }));
    await answerLastState(1, 500, "Garage A");
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await setEndKm(1050);

    expect(addressInput().value).toBe("Street 51.2");
    const data = await save();
    expect(data.location).toBe("Street 51.2");
    expect(data.gps_coords).toBe("51.200000, 4.500000");
  });

  it("keeps an address typed by the user when a car is chosen afterwards", async () => {
    renderForm();
    await act(async () => answerGps(51.2, 4.5));
    await screen.findByDisplayValue("Street 51.2");

    await userEvent.clear(addressInput());
    await userEvent.type(addressInput(), "My own street 5");
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await setEndKm(1050);

    expect(addressInput().value).toBe("My own street 5");
    const data = await save();
    expect(data.location).toBe("My own street 5");
    // Typing detaches the address from the old coordinates.
    expect(data.gps_coords).toBeNull();
  });

  it("keeps a cleared address empty when a car is chosen afterwards", async () => {
    renderForm();
    await act(async () => answerGps(51.2, 4.5));
    await screen.findByDisplayValue("Street 51.2");

    await userEvent.clear(addressInput());
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await setEndKm(1050);

    expect(addressInput().value).toBe("");
    const data = await save();
    expect(data.location).toBeNull();
    expect(data.gps_coords).toBeNull();
  });

  it("keeps the address after clearing only the coordinates", async () => {
    renderForm();
    await act(async () => answerGps(51.2, 4.5));
    await screen.findByDisplayValue("Street 51.2");

    await userEvent.click(screen.getByLabelText(t("action.clear_gps")));
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await setEndKm(1050);

    expect(addressInput().value).toBe("Street 51.2");
    const data = await save();
    expect(data.location).toBe("Street 51.2");
    expect(data.gps_coords).toBeNull();
  });

  it("keeps the address and coordinates of the last map click", async () => {
    renderForm();
    await act(async () => answerGps(51.2, 4.5));
    await screen.findByDisplayValue("Street 51.2");
    await waitFor(() => expect(h.maps).toHaveLength(1));

    await act(async () => h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } }));
    await screen.findByDisplayValue("Street 51.4");
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    await answerLastState(2, 1000, "Old garage");
    await setEndKm(1050);

    const data = await save();
    expect(data.location).toBe("Street 51.4");
    expect(data.gps_coords).toBe("51.400000, 4.700000");
  });

  it("does not change the address of an existing trip when its car's state arrives", async () => {
    renderForm({
      defaultValues: {
        id: 7,
        person_id: 1,
        car_id: 2,
        date: "2026-01-02",
        start_odometer: 900,
        end_odometer: 950,
        location: "Home street 1",
        gps_coords: "51.100000, 4.400000",
        parking: null,
      },
    });
    // An existing trip ignores the car's last state altogether; give the query time to deliver.
    await act(async () => {
      h.deferredFor(2).resolve({ odometer: 2000, location: "Somewhere else", source: "trip" });
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(addressInput().value).toBe("Home street 1");
    const data = await save();
    expect(data.location).toBe("Home street 1");
    expect(data.gps_coords).toBe("51.100000, 4.400000");
    expect(data.start_odometer).toBe(900);
    expect(data.end_odometer).toBe(950);
  });
});

describe("cost of a saved trip after a price change", () => {
  // The page has a non-breaking space, which the text search reads as a normal one.
  const euro = (amount: number) => fmtMoney(amount).replace(/\s/g, " ");
  // Entered at 0.20 per km; car A costs 0.30 today.
  const saved = {
    id: 5,
    person_id: 1,
    car_id: 1,
    date: "2026-05-01",
    start_odometer: 100,
    end_odometer: 200,
    km: 100,
    amount: 20,
  };

  it("shows the original amount and rate, also after a new distance", async () => {
    renderForm({ defaultValues: saved });
    expect(screen.getByText(t("form.rate_original"))).toBeInTheDocument();
    expect(screen.getByText("€ 0,20 / km")).toBeInTheDocument();
    expect(screen.getAllByText(euro(20))).not.toHaveLength(0);
    fireEvent.change(document.querySelector('input[name="end_odometer"]') as HTMLInputElement, {
      target: { value: "250" },
    });
    expect(await screen.findAllByText(euro(30))).not.toHaveLength(0);
  });

  it("shows today's price for another car", async () => {
    renderForm({ defaultValues: saved });
    await userEvent.click(screen.getByRole("button", { name: "Car B" }));
    expect(await screen.findAllByText(euro(40))).not.toHaveLength(0);
    expect(screen.getByText("€ 0,40 / km")).toBeInTheDocument();
    expect(screen.queryByText(t("form.rate_original"))).not.toBeInTheDocument();
  });

  it("shows the normal rate when the price is still the same", () => {
    renderForm({ defaultValues: { ...saved, amount: 30 } });
    expect(screen.getByText(t("form.rate"))).toBeInTheDocument();
    expect(screen.queryByText(t("form.rate_original"))).not.toBeInTheDocument();
  });
});
