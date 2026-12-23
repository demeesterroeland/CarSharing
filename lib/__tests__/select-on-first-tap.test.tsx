// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { selectOnFirstTap } from "../form-utils";

const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement;
const selected = (i: HTMLInputElement) => i.value.slice(i.selectionStart!, i.selectionEnd!);

function setup() {
  render(
    <>
      <input aria-label="amount" defaultValue="0" {...selectOnFirstTap} />
      <input aria-label="liters" defaultValue="40.3" {...selectOnFirstTap} />
    </>
  );
  return userEvent.setup();
}

afterEach(cleanup);

describe("selectOnFirstTap", () => {
  it("replaces the value when typing after the first tap", async () => {
    const user = setup();
    await user.click(field("amount"));
    await user.keyboard("74,37");
    expect(field("amount").value).toBe("74,37");
  });

  it("selects the value when moving to the field with Tab", async () => {
    const user = setup();
    await user.click(field("amount"));
    await user.tab();
    expect(selected(field("liters"))).toBe("40.3");
  });

  it("places the cursor on a second tap", async () => {
    const user = setup();
    await user.click(field("liters"));
    expect(selected(field("liters"))).toBe("40.3");
    await user.click(field("liters"));
    expect(selected(field("liters"))).toBe("");
  });

  it("selects again after leaving the field", async () => {
    const user = setup();
    await user.click(field("liters"));
    await user.click(field("amount"));
    await user.click(field("liters"));
    expect(selected(field("liters"))).toBe("40.3");
  });
});
