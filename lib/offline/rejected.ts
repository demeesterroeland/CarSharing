import type { TFunction } from "@/lib/i18n";
import { describeServerMessage } from "@/lib/locked-year";
import { parseReading, readingsOrdered } from "@/lib/odometer";
import type { QueuedMutation } from "./outbox";

/** The server's answers that can be about the order of the readings. */
const ORDER_ERRORS = ["Validation failed", "End odometer must be higher than start odometer"];

/** What to tell the user about a queued item the server refused and the queue dropped. */
export function describeRejected(
  item: QueuedMutation,
  serverMessage: string,
  t: TFunction
): { title: string; reason: string } {
  serverMessage = describeServerMessage(serverMessage, t);
  const body = (item.body ?? {}) as Record<string, unknown>;
  if (item.resource !== "trips" || typeof body.date !== "string") {
    return { title: t("offline.rejected_generic"), reason: serverMessage };
  }
  const start = parseReading(body.start_odometer);
  const end = parseReading(body.end_odometer);
  const title = t("offline.rejected_trip", {
    date: body.date,
    start: start ?? "?",
    end: end ?? "?",
  });
  const unordered =
    ORDER_ERRORS.includes(serverMessage) &&
    start !== null &&
    end !== null &&
    !readingsOrdered(start, end);
  return { title, reason: unordered ? t("validation.end_gt_start") : serverMessage };
}
