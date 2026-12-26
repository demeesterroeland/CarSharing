import { en } from "./messages/en";
import { nl, type MessageKey, type Messages } from "./messages/nl";

type Params = Record<string, string | number>;
const PLACEHOLDER = /\{(\w+)\}/g;

const locales = { nl, en } as const;
export type Locale = keyof typeof locales;

/** The language the server renders, and therefore the one every hydrating render must use. */
export const DEFAULT_LOCALE: Locale = "nl";

const STORAGE_KEY = "carsharing_locale";

// Module state behind t(). It starts at the default on server and client alike so the
// hydrating render matches the server HTML. The LocaleProvider applies the stored
// language right after hydration; components follow it through subscribeLocale()
// (React: useSyncExternalStore in useT/useLocale), not through this variable alone.
let activeLocale: Locale = DEFAULT_LOCALE;
const listeners = new Set<() => void>();

export function getLocale(): Locale {
  return activeLocale;
}

/** Server snapshot for useSyncExternalStore: what the server renders, and what hydration must use. */
export function getServerLocale(): Locale {
  return DEFAULT_LOCALE;
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "nl" || stored === "en" ? stored : null;
  } catch {
    // Storage blocked (private mode, site data disabled): no stored choice.
    return null;
  }
}

export function setLocale(locale: Locale) {
  const changed = locale !== activeLocale;
  activeLocale = locale;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Storage blocked (private mode, full): the language still applies for this session.
    }
    document.documentElement.lang = locale;
  }
  if (changed) listeners.forEach((l) => l());
}

export function translate(locale: Locale, key: MessageKey, params?: Params): string {
  const messages: Messages = locales[locale];
  const template: string = messages[key];
  if (!params) return template;
  return template.replace(PLACEHOLDER, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

export type TFunction = (key: MessageKey, params?: Params) => string;

// One stable function per locale, so hooks can hand out a translator whose identity only
// changes when the language does (safe in effect/memo dependency lists).
const translators: Record<Locale, TFunction> = {
  nl: (key, params) => translate("nl", key, params),
  en: (key, params) => translate("en", key, params),
};

export function getTranslator(locale: Locale): TFunction {
  return translators[locale];
}

export function t(key: MessageKey, params?: Params): string {
  return translate(activeLocale, key, params);
}

const NOUNS = {
  trip: ["dashboard.noun_trip", "dashboard.noun_trips"],
  fillup: ["dashboard.noun_fillup", "dashboard.noun_fillups"],
  expense: ["stats.expense", "stats.expenses"],
} as const satisfies Record<string, readonly [MessageKey, MessageKey]>;

/** "1 trip", "2 trips" */
export function countOf(t: TFunction, n: number, noun: keyof typeof NOUNS): string {
  return `${n} ${t(NOUNS[noun][n === 1 ? 0 : 1])}`;
}

export function buildMissingLabel(fields: (string | false | null | undefined)[]): string {
  const missing = fields.filter(Boolean) as string[];
  if (missing.length === 0) return "";
  return `${t("field.fields_missing")}:\n${missing.map((f) => `  ${f}`).join("\n")}`;
}

export type { MessageKey } from "./messages/nl";
