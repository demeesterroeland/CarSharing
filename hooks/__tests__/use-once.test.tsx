// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useOnce } from "../use-once";

it("ignores a second save until the first is done", () => {
  const { result } = renderHook(() => useOnce());
  const save = vi.fn();
  result.current(save);
  result.current(save);
  expect(save).toHaveBeenCalledTimes(1);
  save.mock.calls[0][0]();
  result.current(save);
  expect(save).toHaveBeenCalledTimes(2);
});
