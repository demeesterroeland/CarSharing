import { describe, expect, it } from "vitest";
import { calcPaymentYear, calcPricePerLiter, calcTripAmount, rescaleTripAmount } from "../formulas";

describe("calcTripAmount", () => {
  it("charges full price when person has no discount", () => {
    // price_per_km=0.25, discount=0, discount_long=0, km=8029
    expect(calcTripAmount(8029, 0.25, 0, 0)).toBeCloseTo(2007.25);
  });

  it("applies short-trip discount for first 500km, long discount beyond", () => {
    // price_per_km=0.20, discount=0.25, discount_long=0.50, km=2299
    // 500 * 0.20 * (1-0.25) + 1799 * 0.20 * (1-0.50) = 75 + 179.90 = 254.90
    expect(calcTripAmount(2299, 0.2, 0.25, 0.5)).toBeCloseTo(254.9);
  });

  it("applies only short-trip rate for trips <= 500km", () => {
    // 100km, price_per_km=0.20, discount=0.25
    // 100 * 0.20 * (1-0.25) = 15.00
    expect(calcTripAmount(100, 0.2, 0.25, 0.5)).toBeCloseTo(15.0);
  });

  it("handles exactly 500km", () => {
    // 500 * 0.20 * (1-0.25) = 75.00
    expect(calcTripAmount(500, 0.2, 0.25, 0.5)).toBeCloseTo(75.0);
  });
});

describe("rescaleTripAmount", () => {
  it("keeps the amount when the distance stays the same", () => {
    expect(rescaleTripAmount({ km: 100, amount: 20 }, 100, 0.5, 0.1, 0.2)).toBe(20);
  });

  it("uses the old price over the 500 km limit too", () => {
    const amount = calcTripAmount(400, 0.2, 0.25, 0.5);
    expect(rescaleTripAmount({ km: 400, amount }, 900, 0.3, 0.25, 0.5)).toBeCloseTo(
      calcTripAmount(900, 0.2, 0.25, 0.5)
    );
  });

  it("uses the old discount for short trips", () => {
    const amount = calcTripAmount(100, 0.2, 0.25, 0.5);
    expect(rescaleTripAmount({ km: 100, amount }, 200, 0.3, 0, 0)).toBeCloseTo(30);
  });

  it("uses today's price for a trip that had no distance", () => {
    expect(rescaleTripAmount({ km: 0, amount: 0 }, 100, 0.3, 0, 0)).toBeCloseTo(30);
  });

  it("keeps the old price per km when a trip is free today", () => {
    expect(rescaleTripAmount({ km: 100, amount: 20 }, 50, 0.3, 1, 1)).toBeCloseTo(10);
  });
});

describe("calcPricePerLiter", () => {
  it("divides amount by liters", () => {
    expect(calcPricePerLiter(50, 22.8)).toBeCloseTo(2.19, 2);
  });

  it("returns 0 when liters is 0", () => {
    expect(calcPricePerLiter(50, 0)).toBe(0);
  });
});

describe("calcPaymentYear", () => {
  it("returns year minus 1", () => {
    expect(calcPaymentYear("2026-01-08")).toBe(2025);
    expect(calcPaymentYear("2019-01-04")).toBe(2018);
  });
});
