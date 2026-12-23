// @vitest-environment jsdom
import "@testing-library/jest-dom";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocationPicker } from "../location-picker";

// Leaflet stays "loading" until openGate() is called, so the first test can let
// GPS answer before the map exists.
const h = vi.hoisted(() => {
  let openGate = () => {};
  const gate = new Promise<void>((resolve) => (openGate = resolve));
  return { gate, openGate, maps: [] as any[], markers: [] as any[] };
});

vi.mock("leaflet", async () => {
  await h.gate;
  const map = () => {
    const m: any = { view: null, handlers: {} };
    m.setView = (center: [number, number], zoom: number) => ((m.view = { center, zoom }), m);
    m.on = (name: string, fn: any) => (m.handlers[name] = fn);
    m.remove = vi.fn();
    m.invalidateSize = vi.fn();
    h.maps.push(m);
    return m;
  };
  const marker = (pos: [number, number], options: any) => {
    const m: any = { pos, options, handlers: {} };
    m.addTo = () => m;
    m.on = (name: string, fn: any) => (m.handlers[name] = fn);
    m.setLatLng = (p: [number, number]) => (m.pos = p);
    m.remove = vi.fn();
    m.getLatLng = () => ({ lat: m.pos[0], lng: m.pos[1] });
    h.markers.push(m);
    return m;
  };
  const layer = () => ({ addTo: vi.fn() });
  return { map, marker, divIcon: vi.fn(), tileLayer: layer, control: { zoom: layer } };
});
vi.mock("@/lib/i18n", () => ({ t: (k: string) => k }));
vi.mock("@/lib/theme-context", () => ({ useTheme: () => ({ theme: "mono" }) }));

let answerGps: (lat: number, lng: number) => void;
const coordsChanged = vi.fn();
const addressChanged = vi.fn();

function Form({
  initial = null,
  initialAddress = null,
  autoGps,
}: {
  initial?: string | null;
  initialAddress?: string | null;
  autoGps?: boolean;
}) {
  const [coords, setCoords] = useState<string | null>(initial);
  const [address, setAddress] = useState<string | null>(initialAddress);
  return (
    <LocationPicker
      address={address}
      coords={coords}
      onAddressChange={(v) => {
        addressChanged(v);
        setAddress(v);
      }}
      onCoordsChange={(v) => {
        coordsChanged(v);
        setCoords(v);
      }}
      autoGps={autoGps}
    />
  );
}

beforeEach(() => {
  h.maps.length = 0;
  h.markers.length = 0;
  coordsChanged.mockClear();
  addressChanged.mockClear();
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

describe("LocationPicker pin", () => {
  // Must stay first: it is the only test that runs while Leaflet is loading.
  it("shows a draggable pin when GPS answers before the map is ready (#390)", async () => {
    render(<Form autoGps />);
    await act(async () => answerGps(51.2, 4.5));
    expect(h.maps).toHaveLength(0);

    await act(async () => h.openGate());
    await waitFor(() => expect(h.markers).toHaveLength(1));
    expect(h.markers[0].pos).toEqual([51.2, 4.5]);
    expect(h.markers[0].options.draggable).toBe(true);
    expect(h.maps[0].view).toEqual({ center: [51.2, 4.5], zoom: 15 });

    h.markers[0].pos = [51.3, 4.6];
    await act(async () => h.markers[0].handlers.dragend());
    expect(coordsChanged).toHaveBeenLastCalledWith("51.300000, 4.600000");
    expect(await screen.findByDisplayValue("Street 51.3")).toBeInTheDocument();
  });

  it("shows the pin when GPS answers after the map is ready", async () => {
    render(<Form autoGps />);
    await waitFor(() => expect(h.maps).toHaveLength(1));
    expect(h.markers).toHaveLength(0);

    await act(async () => answerGps(51.2, 4.5));
    expect(h.markers).toHaveLength(1);
    expect(h.markers[0].pos).toEqual([51.2, 4.5]);
    expect(h.maps[0].view).toEqual({ center: [51.2, 4.5], zoom: 16 });
  });

  it("opens an existing entry with its pin", async () => {
    render(<Form initial="51.1, 4.4" />);
    await waitFor(() => expect(h.markers).toHaveLength(1));
    expect(h.markers[0].pos).toEqual([51.1, 4.4]);
    expect(h.maps[0].view).toEqual({ center: [51.1, 4.4], zoom: 15 });
    expect(coordsChanged).not.toHaveBeenCalled();
  });

  it("moves the same pin on a map click", async () => {
    render(<Form initial="51.1, 4.4" />);
    await waitFor(() => expect(h.markers).toHaveLength(1));
    await act(async () => {
      h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } });
    });
    expect(h.markers).toHaveLength(1);
    expect(h.markers[0].pos).toEqual([51.4, 4.7]);
    expect(coordsChanged).toHaveBeenLastCalledWith("51.400000, 4.700000");
  });
});

// Lookups that only finish when the test says so, to test the order they finish in.
function holdLookups() {
  const pending: Record<string, (r: Response) => void> = {};
  vi.stubGlobal(
    "fetch",
    vi.fn(
      (url: string) =>
        new Promise<Response>((resolve) => {
          pending[new URL(url).searchParams.get("lat")!] = resolve;
        })
    )
  );
  return (lat: string) =>
    act(async () =>
      pending[lat](new Response(JSON.stringify({ address: { road: `Street ${lat}` } })))
    );
}

const textBox = () => screen.getByPlaceholderText("form.location_placeholder") as HTMLInputElement;

describe("LocationPicker address (#396)", () => {
  it("shows an address that the form changes from outside", async () => {
    function Outside() {
      const [address, setAddress] = useState<string | null>("First");
      return (
        <>
          <button onClick={() => setAddress("Set by the form")}>outside</button>
          <LocationPicker
            address={address}
            coords={null}
            onAddressChange={setAddress}
            onCoordsChange={() => {}}
          />
        </>
      );
    }
    render(<Outside />);
    expect(textBox().value).toBe("First");
    await userEvent.click(screen.getByText("outside"));
    expect(textBox().value).toBe("Set by the form");
  });

  it("keeps what the user typed when the form echoes it back", async () => {
    render(<Form />);
    await userEvent.type(textBox(), "Main street 1");
    expect(textBox().value).toBe("Main street 1");
    expect(addressChanged).toHaveBeenLastCalledWith("Main street 1");
  });

  it("uses the lookup of the last map click when an earlier lookup finishes later", async () => {
    const finish = holdLookups();
    render(<Form initial="51.1, 4.4" />);
    await waitFor(() => expect(h.maps).toHaveLength(1));
    await act(async () => {
      h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } });
    });
    await act(async () => {
      h.maps[0].handlers.click({ latlng: { lat: 51.5, lng: 4.8 } });
    });

    await finish("51.5");
    await finish("51.4");

    expect(textBox().value).toBe("Street 51.5");
    const addresses = addressChanged.mock.calls.map(([v]) => v).filter(Boolean);
    expect(addresses).toEqual(["Street 51.5"]);
    expect(addressChanged).toHaveBeenLastCalledWith("Street 51.5");
    expect(coordsChanged).toHaveBeenLastCalledWith("51.500000, 4.800000");
  });

  it("does not fill in an address for a pin that was cleared while looking it up", async () => {
    const finish = holdLookups();
    render(<Form autoGps />);
    await act(async () => answerGps(51.2, 4.5));
    expect(coordsChanged).toHaveBeenLastCalledWith("51.200000, 4.500000");

    await userEvent.click(screen.getByLabelText("action.clear_gps"));
    expect(coordsChanged).toHaveBeenLastCalledWith(null);
    await finish("51.2");

    expect(textBox().value).toBe("");
    expect(textBox().readOnly).toBe(false);
    expect(addressChanged).not.toHaveBeenCalledWith(expect.any(String));
  });

  it("does not overwrite an address typed before the automatic GPS fix arrives", async () => {
    render(<Form autoGps />);
    await userEvent.type(textBox(), "My street 5");
    await act(async () => answerGps(51.2, 4.5));

    expect(textBox().value).toBe("My street 5");
    expect(addressChanged).toHaveBeenLastCalledWith("My street 5");
    expect(coordsChanged).not.toHaveBeenCalled();
  });

  it("still uses the GPS button after typing", async () => {
    render(<Form />);
    await userEvent.type(textBox(), "My street 5");
    await userEvent.click(screen.getByLabelText("location.use_gps"));
    await act(async () => answerGps(51.2, 4.5));

    expect(await screen.findByDisplayValue("Street 51.2")).toBeInTheDocument();
    expect(coordsChanged).toHaveBeenLastCalledWith("51.200000, 4.500000");
  });

  // The form can be saved at any moment, also before a lookup has finished.
  it("drops the old address as soon as the pin moves, before the new one is known", async () => {
    const finish = holdLookups();
    render(<Form />);
    await waitFor(() => expect(h.maps).toHaveLength(1));
    await userEvent.type(textBox(), "Old street 1");
    await act(async () => {
      h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } });
    });
    expect(coordsChanged).toHaveBeenLastCalledWith("51.400000, 4.700000");
    expect(addressChanged).toHaveBeenLastCalledWith(null);

    await finish("51.4");
    expect(textBox().value).toBe("Street 51.4");
    expect(addressChanged).toHaveBeenLastCalledWith("Street 51.4");
  });

  it("replaces the old address and pin as soon as coordinates are typed", async () => {
    render(<Form initial="51.1, 4.4" initialAddress="Old street 1" />);
    expect(textBox().value).toBe("Old street 1");
    await userEvent.clear(textBox());
    await userEvent.type(textBox(), "51.3, 4.6");
    expect(textBox().value).toBe("51.3, 4.6");
    expect(addressChanged).toHaveBeenLastCalledWith("51.3, 4.6");
    expect(coordsChanged).toHaveBeenLastCalledWith(null);

    expect(await screen.findByDisplayValue("Street 51.3")).toBeInTheDocument();
    expect(coordsChanged).toHaveBeenLastCalledWith("51.300000, 4.600000");
  });

  const debounce = () => act(async () => void (await new Promise((r) => setTimeout(r, 700))));

  it("uses GPS when the button is clicked right after typing coordinates", async () => {
    render(<Form />);
    await userEvent.type(textBox(), "51.1, 4.4");
    await userEvent.click(screen.getByLabelText("location.use_gps"));
    await debounce();
    await act(async () => answerGps(51.2, 4.5));

    expect(textBox().value).toBe("Street 51.2");
    expect(coordsChanged).toHaveBeenLastCalledWith("51.200000, 4.500000");
  });

  it("uses a map click made right after typing coordinates", async () => {
    render(<Form />);
    await waitFor(() => expect(h.maps).toHaveLength(1));
    await userEvent.type(textBox(), "51.1, 4.4");
    await act(async () => {
      h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } });
    });
    await debounce();

    expect(textBox().value).toBe("Street 51.4");
    expect(coordsChanged).toHaveBeenLastCalledWith("51.400000, 4.700000");
  });

  it.each(["51.3, -", "., .", "95.1, 4.4"])("treats %s as text, not coordinates", async (text) => {
    render(<Form />);
    await userEvent.type(textBox(), text);
    await debounce();

    expect(textBox().value).toBe(text);
    expect(coordsChanged).not.toHaveBeenCalledWith(expect.any(String));
  });

  it("removes the pin from the map when the coordinates are cleared", async () => {
    render(<Form initial="51.1, 4.4" />);
    await waitFor(() => expect(h.markers).toHaveLength(1));
    await userEvent.click(screen.getByLabelText("action.clear_gps"));
    expect(h.markers[0].remove).toHaveBeenCalled();

    await act(async () => {
      h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } });
    });
    expect(h.markers).toHaveLength(2);
  });

  it("keeps showing that GPS is busy when an older request fails", async () => {
    const fail: (() => void)[] = [];
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition: (_ok: any, err: any) => fail.push(err) },
    });
    render(<Form />);
    const button = screen.getByLabelText("location.use_gps");
    await userEvent.click(button);
    await userEvent.click(button);
    act(() => fail[0]());
    expect(button).toHaveTextContent("…");
    act(() => fail[1]());
    expect(screen.getByText("error.gps_unavailable")).toBeInTheDocument();
  });
});
