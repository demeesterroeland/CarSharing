// @vitest-environment jsdom
import "@testing-library/jest-dom";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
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

function Form({ initial = null, autoGps }: { initial?: string | null; autoGps?: boolean }) {
  const [coords, setCoords] = useState<string | null>(initial);
  const [address, setAddress] = useState<string | null>(null);
  return (
    <LocationPicker
      address={address}
      coords={coords}
      onAddressChange={setAddress}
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
    await act(async () => h.maps[0].handlers.click({ latlng: { lat: 51.4, lng: 4.7 } }));
    expect(h.markers).toHaveLength(1);
    expect(h.markers[0].pos).toEqual([51.4, 4.7]);
    expect(coordsChanged).toHaveBeenLastCalledWith("51.400000, 4.700000");
  });
});
