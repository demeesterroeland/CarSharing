"use client";
import {
  getLocale,
  getServerLocale,
  getTranslator,
  readStoredLocale,
  setLocale,
  subscribeLocale,
  type Locale,
  type TFunction,
} from "@/lib/i18n";
import React, { useLayoutEffect, useMemo, useSyncExternalStore } from "react";

// Language handling and hydration
// --------------------------------
// The server cannot see localStorage, so every server-rendered page is Dutch. A hydrating
// render must produce exactly that HTML or React throws error #418. Therefore:
//
//  * Components read the language with useSyncExternalStore (useLocale / useT). During
//    hydration React uses the *server snapshot* ("nl") whenever that component hydrates;
//    this matters because Suspense boundaries hydrate in a later pass than the root.
//    After hydration React compares with the client snapshot and re-renders at once if the
//    stored language differs. A React context would not do: a deferred boundary would
//    read the already-switched context value and mismatch.
//  * LocaleProvider applies the stored language once, in a layout effect (after the root
//    hydrated). That updates the store and every subscribed component re-renders.
//    Children keep their element identity; the subscription is what re-renders them.
//  * A component that imports t() directly and does not subscribe must not render text
//    that is part of the server HTML: during a deferred hydration it would read the
//    already-switched module language.

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    const stored = readStoredLocale();
    if (stored) setLocale(stored);
  }, []);
  return <>{children}</>;
}

function useActiveLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, getServerLocale);
}

export function useLocale() {
  const locale = useActiveLocale();
  return useMemo(() => ({ locale, setLocale }), [locale]);
}

export function useT(): TFunction {
  return getTranslator(useActiveLocale());
}

export type { Locale } from "@/lib/i18n";
