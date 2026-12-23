import type { FocusEvent, MouseEvent } from "react";

export function parseDecimalInput(value: string | number): number {
  if (typeof value === "number") return value;
  if (value.trim() === "") return NaN;
  return Number(value.replace(",", "."));
}

// The input whose first tap is in progress: it had no focus when the tap began.
let firstTapOn: HTMLInputElement | null = null;

/**
 * Props for a text input that selects its whole value when the user enters it,
 * so typing replaces the value. A second tap places the cursor as usual.
 *
 * Focus alone is not enough: the browser may place the cursor after the focus
 * event, which clears the selection. So a first tap selects again on click.
 */
export const selectOnFirstTap = {
  onMouseDown: (e: MouseEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    firstTapOn = input.ownerDocument.activeElement === input ? null : input;
  },
  onFocus: (e: FocusEvent<HTMLInputElement>) => e.currentTarget.select(),
  onClick: (e: MouseEvent<HTMLInputElement>) => {
    if (firstTapOn === e.currentTarget) e.currentTarget.select();
    firstTapOn = null;
  },
};
