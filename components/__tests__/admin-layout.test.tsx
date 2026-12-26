// @vitest-environment jsdom
import AdminLayout from "@/app/admin/layout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/settlement",
  useRouter: () => router,
}));
vi.mock("@/components/page-header", () => ({ PageHeader: () => null, TITLE_BAR_HEIGHT: 0 }));

const requests: string[] = [];
let answerMe: (response: Response) => void;

beforeEach(() => {
  requests.length = 0;
  router.replace.mockReset();
  const me = new Promise<Response>((resolve) => (answerMe = resolve));
  vi.stubGlobal("fetch", (url: string) => {
    requests.push(url);
    return url.startsWith("/api/me") ? me : Promise.resolve(Response.json([]));
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminLayout>
        <p>page</p>
      </AdminLayout>
    </QueryClientProvider>
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const dataRequests = () => requests.filter((url) => !url.startsWith("/api/me"));

// Issue #410: the page requested data the server refuses before the redirect.
it("sends a member without rights home without showing the page or requesting its data", async () => {
  expect(screen.queryByText("page")).toBeNull();
  answerMe(Response.json({ personId: 1, isAdmin: false, isOwner: false }));
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
  expect(screen.queryByText("page")).toBeNull();
  expect(dataRequests()).toEqual([]);
});

it("requests nothing for someone whose session has ended", async () => {
  answerMe(Response.json(null));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(screen.queryByText("page")).toBeNull();
  expect(dataRequests()).toEqual([]);
});

it.each([
  ["an admin", { isAdmin: true, isOwner: false }],
  ["a car owner", { isAdmin: false, isOwner: true }],
])("shows the page to %s", async (_name, rights) => {
  answerMe(Response.json({ personId: 1, ...rights }));
  expect(await screen.findByText("page")).toBeInTheDocument();
  await waitFor(() =>
    expect(dataRequests().filter((url) => url.startsWith("/api/admin/summary"))).toHaveLength(1)
  );
  expect(router.replace).not.toHaveBeenCalled();
});

it("shows the page when the server can't say who this is", async () => {
  answerMe(new Response("", { status: 502 }));
  expect(await screen.findByText("page")).toBeInTheDocument();
  expect(router.replace).not.toHaveBeenCalled();
});
