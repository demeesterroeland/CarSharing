// @vitest-environment jsdom
import { useSettlement } from "@/hooks/use-settlement";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Members who are not an owner or admin get a 403 from the settlement route,
// so the home page must not ask for it (#403).

const apiFetch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/client", () => ({ apiFetch }));

function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("useSettlement", () => {
  beforeEach(() => {
    apiFetch.mockReset().mockResolvedValue({ year: 2026, members: [] });
  });
  afterEach(cleanup);

  it("requests the settlement by default", async () => {
    const { result } = renderHook(() => useSettlement(2026), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(apiFetch).toHaveBeenCalledExactlyOnceWith("/api/settlement/2026");
  });

  it("makes no request while disabled, and one once enabled", async () => {
    const { result, rerender } = renderHook(({ enabled }) => useSettlement(2026, { enabled }), {
      wrapper: wrapper(),
      initialProps: { enabled: false },
    });
    expect(result.current.fetchStatus).toBe("idle");
    expect(apiFetch).not.toHaveBeenCalled();

    rerender({ enabled: true });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });
});
