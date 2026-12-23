import { describe, expect, it } from "vitest";
import {
  MAX_TRIP_KM,
  applyReading,
  completeEndDigits,
  isReadingChange,
  odometerGap,
  parseReading,
  readingsOrdered,
} from "../odometer";

describe("parseReading", () => {
  it.each([
    ["283153", 283153],
    [" 42 ", 42],
    ["010", 10],
    [0, 0],
    [17, 17],
  ])("reads %j as %j", (input, expected) => {
    expect(parseReading(input)).toBe(expected);
  });

  it.each([
    "",
    "  ",
    "12.5",
    "-3",
    "1e3",
    "abc",
    "9".repeat(20),
    "9".repeat(400),
    NaN,
    1.5,
    -1,
    null,
    undefined,
  ])("rejects %j", (input) => {
    expect(parseReading(input)).toBeNull();
  });
});

describe("readingsOrdered", () => {
  it("needs end above start", () => {
    expect(readingsOrdered(100, 101)).toBe(true);
    expect(readingsOrdered(100, 100)).toBe(false);
    expect(readingsOrdered(100, 99)).toBe(false);
  });
});

describe("completeEndDigits", () => {
  it("completes three digits to the first number above start", () => {
    expect(completeEndDigits("163", 283153)).toBe("283163");
  });

  it("goes past a thousand, also with a leading zero", () => {
    expect(completeEndDigits("010", 283995)).toBe("284010");
    expect(completeEndDigits("05", 283995)).toBe("284005");
    expect(completeEndDigits("5", 283999)).toBe("284005");
  });

  it("completes one and two digits", () => {
    expect(completeEndDigits("7", 283153)).toBe("283157");
    expect(completeEndDigits("40", 283153)).toBe("283240");
    expect(completeEndDigits("2", 283153)).toBe("283162");
  });

  it("completes typed digits that are below the start digits to the next round", () => {
    expect(completeEndDigits("100", 283153)).toBe("284100");
  });

  it("never changes a number above start", () => {
    expect(completeEndDigits("163", 100)).toBeNull();
    expect(completeEndDigits("283200", 283153)).toBeNull();
    expect(completeEndDigits("999", 5)).toBeNull();
  });

  it("never changes a number of more than three digits, even below start", () => {
    expect(completeEndDigits("1000", 283153)).toBeNull();
    expect(completeEndDigits("0010", 283153)).toBeNull();
  });

  it("leaves digits that equal the end of the start alone: that is a 0 km trip, not 1,000 km", () => {
    expect(completeEndDigits("153", 283153)).toBeNull();
    expect(completeEndDigits("53", 283153)).toBeNull();
    expect(completeEndDigits("3", 283153)).toBeNull();
    expect(completeEndDigits("0", 0)).toBeNull();
  });

  it("does nothing without a usable start or typed value", () => {
    expect(completeEndDigits("163", null)).toBeNull();
    expect(completeEndDigits("", 283153)).toBeNull();
    expect(completeEndDigits("12a", 283153)).toBeNull();
    expect(completeEndDigits("-5", 283153)).toBeNull();
  });

  it("stays within the thousand above start for any typed digits", () => {
    for (const typed of ["0", "00", "000", "9", "99", "999", "042"]) {
      const done = completeEndDigits(typed, 283153);
      if (done === null) continue;
      expect(Number(done)).toBeGreaterThan(283153);
      expect(Number(done) - 283153).toBeLessThanOrEqual(MAX_TRIP_KM);
      expect(done.endsWith(String(Number(typed)).padStart(typed.length, "0"))).toBe(true);
    }
  });
});

describe("applyReading", () => {
  const none = { start: false, end: false };

  it("fills both fields from the reading", () => {
    expect(applyReading({ start: "", end: "" }, none, 1000)).toEqual({
      start: "1000",
      end: "1000",
    });
  });

  it("empties both fields for a car without history", () => {
    expect(applyReading({ start: "5", end: "5" }, none, null)).toEqual({ start: "", end: "" });
  });

  it("keeps a typed start and lets end follow it", () => {
    expect(applyReading({ start: "900", end: "" }, { start: true, end: false }, 1000)).toEqual({
      start: "900",
      end: "900",
    });
  });

  it("keeps a typed end", () => {
    expect(applyReading({ start: "", end: "1050" }, { start: false, end: true }, 1000)).toEqual({
      start: "1000",
      end: "1050",
    });
  });
});

describe("odometerGap", () => {
  it("is the difference between start and the car's reading", () => {
    expect(odometerGap("112", 100)).toBe(12);
    expect(odometerGap("95", 100)).toBe(-5);
    expect(odometerGap("100", 100)).toBe(0);
  });

  it("is null without both values", () => {
    expect(odometerGap("", 100)).toBeNull();
    expect(odometerGap("100", null)).toBeNull();
  });
});

describe("isReadingChange", () => {
  it("is true for a new trip", () => {
    expect(isReadingChange(null, 10, 10)).toBe(true);
  });

  it("is false for an edit that keeps both readings", () => {
    expect(isReadingChange({ start: 10, end: 10 }, 10, 10)).toBe(false);
  });

  it("is true when an edit changes either reading", () => {
    expect(isReadingChange({ start: 10, end: 10 }, 10, 12)).toBe(true);
    expect(isReadingChange({ start: 10, end: 10 }, 9, 10)).toBe(true);
  });
});
