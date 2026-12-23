import { getTranslator } from "@/lib/i18n";
import { describe, expect, it } from "vitest";
import type { QueuedMutation } from "./outbox";
import { describeRejected } from "./rejected";

const item = (over: Partial<QueuedMutation>): QueuedMutation => ({
  id: 1,
  url: "/api/trips",
  method: "POST",
  body: {},
  resource: "trips",
  queued_at: 0,
  attempts: 0,
  ...over,
});

describe("describeRejected", () => {
  const tn = getTranslator("nl");
  const te = getTranslator("en");

  it("names the trip and why a 0 km trip is refused", () => {
    const d = describeRejected(
      item({ body: { date: "2026-03-01", start_odometer: 100, end_odometer: 100 } }),
      "Validation failed",
      te
    );
    expect(d.title).toContain("2026-03-01");
    expect(d.title).toContain("100");
    expect(d.reason).toBe("End must be higher than start");
  });

  it.each(["invalid_csrf", "Session revoked", "Too many requests"])(
    "does not blame the readings of a 0 km trip for %s",
    (message) => {
      const d = describeRejected(
        item({ body: { date: "2026-03-01", start_odometer: 100, end_odometer: 100 } }),
        message,
        te
      );
      expect(d.reason).toBe(message);
    }
  );

  it("gives the server's reason for any other rejected trip", () => {
    const d = describeRejected(
      item({ body: { date: "2026-03-01", start_odometer: 100, end_odometer: 150 } }),
      "Not allowed to edit this record",
      tn
    );
    expect(d.reason).toBe("Not allowed to edit this record");
  });

  it("describes another queued item without trip fields", () => {
    const d = describeRejected(item({ resource: "expenses", body: { amount: 5 } }), "Nope", te);
    expect(d.title).not.toContain("undefined");
    expect(d.reason).toBe("Nope");
  });
});
