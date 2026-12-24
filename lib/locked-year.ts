import type { TFunction } from "@/lib/i18n";

/** An entry in a year that was settled and locked can't be added, changed or deleted. */
export class YearLockedError extends Error {
  constructor(year: number) {
    super(`Year ${year} is locked`);
  }
}

/** The server's reason in the user's language when it is about a locked year. */
export function describeServerMessage(message: string, t: TFunction): string {
  const year = /^Year (\d{4}) is locked$/.exec(message)?.[1];
  return year ? t("error.year_locked", { year }) : message;
}
