// @vitest-environment jsdom
import { FuelCard } from "@/components/fuel-card";
import type { FuelFillup } from "@/types";
import "@testing-library/jest-dom";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

const fuel = {
  id: 1,
  date: "2026-12-01",
  amount: 50,
  liters: 30,
  location: null,
  gps_coords: null,
} as FuelFillup;

afterEach(cleanup);

// Issue #409: a fill-up saved before the address was found showed no location.
it.each([
  [
    "the address",
    { location: "Main Street 1", gps_coords: "1.5, 2.5" },
    "30.0L getankt · Main Street 1",
  ],
  ["the coordinates without an address", { gps_coords: "1.5, 2.5" }, "30.0L getankt · 1.5, 2.5"],
  ["no location when there is none", {}, "30.0L getankt"],
])("shows %s", (_name, place, text) => {
  render(<FuelCard fuel={{ ...fuel, ...place }} />);
  expect(screen.getByText(text)).toBeInTheDocument();
});
