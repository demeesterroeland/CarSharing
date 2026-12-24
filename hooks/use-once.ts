import { useCallback, useRef } from "react";

/**
 * Runs a save unless the previous one is still busy. A second tap can come before React shows
 * the first one as pending, and would save everything twice. The save calls `done` at its end.
 */
export function useOnce() {
  const busy = useRef(false);
  return useCallback((save: (done: () => void) => void) => {
    if (busy.current) return;
    busy.current = true;
    save(() => {
      busy.current = false;
    });
  }, []);
}
