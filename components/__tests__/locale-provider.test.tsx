// @vitest-environment jsdom
import { LocaleProvider, useLocale, useT } from "@/components/locale-provider";
import { setLocale } from "@/lib/i18n";
import "@testing-library/jest-dom";
import { Suspense, act } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Issue #392: with "en" stored in localStorage, hydrating the server-rendered (Dutch) page
// threw React error #418. The server cannot see localStorage, so the hydrating render must
// be Dutch too, and the stored language is applied right after.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Label({ id }: { id: string }) {
  const t = useT();
  const { locale } = useLocale();
  return (
    <p data-testid={id}>
      {t("action.save")} ({locale})
    </p>
  );
}

// A Suspense boundary is hydrated in a later pass than the root, after the provider has
// already applied the stored language. It must still hydrate as Dutch.
function App() {
  return (
    <LocaleProvider>
      <Label id="outside" />
      <Suspense fallback={null}>
        <Label id="boundary" />
      </Suspense>
    </LocaleProvider>
  );
}

// Node 26 has its own localStorage global, which is undefined unless configured and hides
// the one from jsdom. A plain in-memory version behaves the same on every Node version.
function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe("LocaleProvider hydration (#392)", () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    setLocale("nl");
    vi.stubGlobal("localStorage", memoryStorage());
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(async () => {
    // Unmount first: a mounted root still listens for language changes.
    await act(async () => root?.unmount());
    root = null;
    container.remove();
    vi.unstubAllGlobals();
  });

  async function hydrateWithStoredLocale(stored: string | null) {
    if (stored) localStorage.setItem("carsharing_locale", stored);
    return hydrate();
  }

  async function hydrate() {
    // Server render: always Dutch, whatever is stored in the browser.
    container.innerHTML = renderToString(<App />);
    expect(container).toHaveTextContent("Opslaan (nl)");

    const recoverable: unknown[] = [];
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    await act(async () => {
      root = hydrateRoot(container, <App />, {
        onRecoverableError: (e) => recoverable.push(e),
      });
    });
    const logged = consoleError.mock.calls.map((c) => String(c[0]));
    consoleError.mockRestore();
    return { recoverable, logged };
  }

  it("hydrates a Dutch server render with English stored without a mismatch, then shows English", async () => {
    const { recoverable, logged } = await hydrateWithStoredLocale("en");

    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(container.querySelector('[data-testid="outside"]')).toHaveTextContent("Save (en)");
    expect(container.querySelector('[data-testid="boundary"]')).toHaveTextContent("Save (en)");
    expect(document.documentElement.lang).toBe("en");
  });

  it.each([null, "nl"] as const)(
    "hydrates without a mismatch and stays Dutch when %s is stored",
    async (stored) => {
      const { recoverable, logged } = await hydrateWithStoredLocale(stored);
      expect(recoverable).toEqual([]);
      expect(logged).toEqual([]);
      expect(container).toHaveTextContent("Opslaan (nl)");
      expect(document.documentElement.lang).toBe("nl");
    }
  );

  it("ignores an invalid stored value", async () => {
    const { recoverable, logged } = await hydrateWithStoredLocale("fr");
    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(container).toHaveTextContent("Opslaan (nl)");
  });

  it("works when the browser blocks storage", async () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });

    const { recoverable, logged } = await hydrate();
    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(container).toHaveTextContent("Opslaan (nl)");

    await act(async () => setLocale("en"));
    expect(container).toHaveTextContent("Save (en)");
  });

  it("re-renders on a language switch without remounting, so typed form data stays", async () => {
    function Form() {
      const t = useT();
      const { setLocale: change } = useLocale();
      return (
        <form>
          <label>
            {t("action.save")}
            <input data-testid="typed" />
          </label>
          <button type="button" onClick={() => change("en")}>
            en
          </button>
          <button type="button" onClick={() => change("nl")}>
            nl
          </button>
        </form>
      );
    }
    root = createRoot(container);
    await act(async () => {
      root!.render(
        <LocaleProvider>
          <Form />
        </LocaleProvider>
      );
    });
    const input = container.querySelector<HTMLInputElement>('[data-testid="typed"]')!;
    input.focus();
    // Uncontrolled input: typed text only survives if the element is not remounted.
    input.value = "typed by the user";
    expect(container).toHaveTextContent("Opslaan");

    await act(async () => {
      container.querySelectorAll("button")[0].click(); // en
    });
    expect(container).toHaveTextContent("Save");
    expect(container.querySelector('[data-testid="typed"]')).toBe(input);
    expect(input.value).toBe("typed by the user");
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem("carsharing_locale")).toBe("en");

    await act(async () => {
      container.querySelectorAll("button")[1].click(); // nl
    });
    expect(container).toHaveTextContent("Opslaan");
    expect(input.value).toBe("typed by the user");
  });
});
