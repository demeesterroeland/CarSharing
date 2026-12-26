import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const currentYear = () => new Date().getFullYear();
// A prerendered page holds the year of the build. The hydrating render must show that same
// year or React throws error #418; right after it the year of the browser is used (#399).
const buildYear = () => Number(process.env.BUILD_YEAR) || currentYear();

/** The current year, for text that is part of a prerendered page. */
export function useCurrentYear(): number {
  return useSyncExternalStore(subscribe, currentYear, buildYear);
}
