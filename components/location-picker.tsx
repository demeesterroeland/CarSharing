"use client";
import { t } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import { fontMono, fontSerif, tokens } from "@/lib/theme-tokens";
import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  address: string | null; // human-readable; stored in location column
  coords: string | null; // "lat, lng"; stored in gps_coords column
  onAddressChange: (v: string | null) => void;
  onCoordsChange: (v: string | null) => void;
  autoGps?: boolean; // fire GPS capture on mount when no coords present
}

function parseCoords(val: string | null): [number, number] | null {
  if (!val) return null;
  const m = val.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = parseFloat(m[1]);
  const lng = parseFloat(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=nl`,
      { headers: { Accept: "application/json" } }
    );
    const data = await res.json();
    const addr = data.address ?? {};
    const parts = [
      addr.road || addr.pedestrian || addr.cycleway || addr.path,
      addr.house_number,
      addr.suburb || addr.neighbourhood || addr.quarter,
      addr.city || addr.town || addr.village || addr.municipality,
    ].filter(Boolean);
    return parts.join(", ") || data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

function makeIcon(L: any) {
  return L.divIcon({
    className: "",
    html: `<svg viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:24px;height:32px;display:block">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 8.5 12 20 12 20S24 20.5 24 12C24 5.373 18.627 0 12 0z" fill="${tokens.ink}"/>
      <circle cx="12" cy="12" r="5" fill="${tokens.paper}"/>
    </svg>`,
    iconSize: [24, 32],
    iconAnchor: [12, 32],
  });
}

export function LocationPicker({
  address,
  coords,
  onAddressChange,
  onCoordsChange,
  autoGps,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const latestCoords = useRef<[number, number] | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const { theme } = useTheme();
  const mono = theme === "mono";

  const [displayText, setDisplayText] = useState(address ?? "");
  const [geocoding, setGeocoding] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "error">("idle");

  // The last address this component handed to the form. When the form's value
  // differs from it, someone else changed it and the text box must follow, so
  // the screen always shows what will be saved (#396).
  const emittedAddress = useRef<string | null>(address ?? null);
  const emitAddress = (v: string | null) => {
    emittedAddress.current = v;
    onAddressChange(v);
  };
  useEffect(() => {
    const incoming = address ?? null;
    if (incoming === emittedAddress.current) return;
    emittedAddress.current = incoming;
    setDisplayText(incoming ?? "");
  }, [address]);

  // Bumped by every newer user action (typing, map click, clearing the pin) and
  // on unmount. An address lookup or GPS answer that finishes after that is
  // stale and must not overwrite what the user did since.
  const epoch = useRef(0);
  const gpsRequest = useRef(0);
  const cancelTypedCoords = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = null;
  };
  useEffect(
    () => () => {
      epoch.current++;
      cancelTypedCoords();
    },
    []
  );

  // Coordinates can change while Leaflet is still loading (GPS often answers
  // first), so the map reads them from here once it is ready.
  useEffect(() => {
    latestCoords.current = parseCoords(coords);
    if (!latestCoords.current) {
      markerRef.current?.remove();
      markerRef.current = null;
    }
  }, [coords]);

  // Moves the pin, creating it if needed. Before the map is ready this only
  // remembers the position; the map places the pin when it is created.
  function showOnMap(lat: number, lng: number, zoom?: number) {
    latestCoords.current = [lat, lng];
    const L = leafletRef.current;
    const map = mapInstance.current;
    if (!L || !map) return;
    if (zoom) map.setView([lat, lng], zoom);
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      return;
    }
    const marker = L.marker([lat, lng], { icon: makeIcon(L), draggable: true }).addTo(map);
    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      applyCoords(pos.lat, pos.lng);
    });
    markerRef.current = marker;
  }

  async function applyCoords(lat: number, lng: number, zoom?: number) {
    const id = ++epoch.current;
    cancelTypedCoords();
    onCoordsChange(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    // The old address belongs to the old place. Drop it now, because the form can
    // be saved before the lookup finishes.
    setDisplayText("");
    emitAddress(null);
    showOnMap(lat, lng, zoom);
    setGeocoding(true);
    const addr = await reverseGeocode(lat, lng);
    if (id !== epoch.current) return; // a newer action owns the address now
    setGeocoding(false);
    setDisplayText(addr);
    emitAddress(addr);
  }

  // Initialise Leaflet map
  useEffect(() => {
    if (!mapRef.current) return;
    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
      markerRef.current = null;
    }
    let cancelled = false;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !mapRef.current) return;

      leafletRef.current = L;
      const parsedCoords = latestCoords.current;
      const center: [number, number] = parsedCoords ?? [51.22, 4.4];

      const map = L.map(mapRef.current, { zoomControl: false }).setView(
        center,
        parsedCoords ? 15 : 11
      );
      L.control.zoom({ position: "bottomright" }).addTo(map);
      // Usage policy: https://operations.osmfoundation.org/policies/tiles/
      // (visible attribution, Referer header, no prefetching or offline download).
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom: 19,
      }).addTo(map);

      mapInstance.current = map;
      if (parsedCoords) showOnMap(parsedCoords[0], parsedCoords[1]);
      map.on("click", (e: any) => applyCoords(e.latlng.lat, e.latlng.lng));

      // Robust sizing: the map is mounted inside a Radix Dialog that opens with
      // a layout/animation, so the container may be zero-sized or hidden at
      // init. Instead of relying on a single fixed timeout, observe the
      // container and invalidate the map size whenever it resizes to a
      // non-zero box (covers the open transition on slow devices / Android PWA).
      const el = mapRef.current;
      if (typeof ResizeObserver !== "undefined" && el) {
        const observer = new ResizeObserver((entries) => {
          if (cancelled || !mapInstance.current) return;
          const rect = entries[0]?.contentRect;
          if (rect && rect.width > 0 && rect.height > 0) {
            mapInstance.current.invalidateSize();
          }
        });
        observer.observe(el);
        resizeObserverRef.current = observer;
      }

      // Belt-and-braces: invalidate on the next frame once the open transition
      // has had a chance to settle. Not relied upon for correctness — the
      // ResizeObserver above is the primary mechanism.
      requestAnimationFrame(() => {
        if (!cancelled && mapInstance.current) mapInstance.current.invalidateSize();
      });
    })();

    return () => {
      cancelled = true;
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = null;
      mapInstance.current?.remove();
      mapInstance.current = null;
      markerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const captureGPS = () => {
    setGpsStatus("loading");
    cancelTypedCoords();
    const request = ++gpsRequest.current;
    // Only the newest request may change the status shown on the button.
    const finish = (status: "idle" | "error") => {
      if (request === gpsRequest.current) setGpsStatus(status);
    };
    // A fix that arrives after the user typed, clicked the map or cleared the
    // pin in the meantime is dropped.
    const startedAt = epoch.current;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const stale = startedAt !== epoch.current;
        finish("idle");
        if (!stale) applyCoords(pos.coords.latitude, pos.coords.longitude, 16);
      },
      () => finish(startedAt !== epoch.current ? "idle" : "error")
    );
  };

  useEffect(() => {
    if (autoGps && !coords) captureGPS();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hasGps = !!coords;

  return (
    <div>
      <div
        style={
          mono
            ? {
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: `1px solid ${tokens.paperDark}`,
                borderRadius: "var(--radius-md, 10px)",
                padding: "10px 14px",
                marginBottom: 8,
                background: tokens.paper,
              }
            : {
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: `1.5px dashed ${tokens.paperDark}`,
                padding: "10px 14px",
                marginBottom: 8,
              }
        }
      >
        {mono && (
          <MapPin
            size={16}
            color={tokens.inkMute}
            strokeWidth={1.75}
            style={{ flexShrink: 0, alignSelf: "flex-start", marginTop: 2 }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <input
            type="text"
            value={geocoding ? t("location.fetching_address") : displayText}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text").trim();
              const parsed = parseCoords(pasted);
              if (parsed) {
                e.preventDefault();
                applyCoords(parsed[0], parsed[1], 15);
              }
            }}
            onChange={(e) => {
              const val = e.target.value;
              setDisplayText(val);
              epoch.current++;
              cancelTypedCoords();
              const parsed = parseCoords(val.trim());
              if (parsed) {
                debounceRef.current = setTimeout(() => applyCoords(parsed[0], parsed[1], 15), 600);
              }
              emitAddress(val || null);
              if (hasGps) onCoordsChange(null);
            }}
            placeholder={t("form.location_placeholder")}
            readOnly={geocoding}
            style={{
              width: "100%",
              fontFamily: fontSerif,
              fontSize: 17,
              fontWeight: mono ? 700 : 600,
              color: geocoding ? tokens.inkMute : tokens.ink,
              background: "transparent",
              border: "none",
              outline: "none",
              padding: 0,
            }}
          />
          {hasGps && (
            <div
              style={{
                fontFamily: fontMono,
                fontSize: mono ? 11 : 8,
                color: tokens.inkMute,
                letterSpacing: mono ? 0 : 1,
                marginTop: 2,
              }}
            >
              {!mono && "📍 "}
              {coords}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={captureGPS}
          aria-label={t("location.use_gps")}
          style={{
            fontFamily: fontMono,
            fontSize: 9,
            letterSpacing: mono ? 0 : 1.5,
            textTransform: mono ? "none" : "uppercase",
            background: "transparent",
            border: `1px solid ${tokens.paperDark}`,
            borderRadius: mono ? "var(--radius-pill, 999px)" : 0,
            color: tokens.inkDim,
            padding: mono ? "5px 12px" : "4px 8px",
            cursor: "pointer",
            flexShrink: 0,
            opacity: gpsStatus === "loading" ? 0.5 : 1,
          }}
        >
          {gpsStatus === "loading" ? "…" : "GPS"}
        </button>
        {hasGps && (
          <button
            type="button"
            onClick={() => {
              // Drops a lookup still running for the pin that is being cleared.
              epoch.current++;
              cancelTypedCoords();
              setGeocoding(false);
              onCoordsChange(null);
            }}
            title={t("action.clear_gps")}
            aria-label={t("action.clear_gps")}
            style={{
              fontFamily: fontMono,
              fontSize: 11,
              background: "transparent",
              border: "none",
              color: tokens.inkMute,
              cursor: "pointer",
              padding: "0 2px",
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        )}
      </div>

      {gpsStatus === "error" && (
        <div
          style={{
            fontFamily: fontMono,
            fontSize: mono ? 11 : 9,
            color: tokens.accent,
            letterSpacing: mono ? 0 : 1,
            marginBottom: 6,
          }}
        >
          {t("error.gps_unavailable")}
        </div>
      )}

      <div
        ref={mapRef}
        style={{
          height: 200,
          minHeight: 200,
          width: "100%",
          border: mono ? `1px solid ${tokens.paperDark}` : `1.5px solid ${tokens.paperDark}`,
          borderRadius: mono ? "var(--radius-md, 10px)" : 0,
          overflow: "hidden",
        }}
      />
      <div
        style={{
          fontFamily: fontMono,
          fontSize: mono ? 11 : 8,
          color: tokens.inkMute,
          letterSpacing: mono ? 0 : 1,
          marginTop: 4,
        }}
      >
        {t("location.map_hint")}
      </div>
    </div>
  );
}
