"use client";
import { useLocale, type Locale } from "@/components/locale-provider";
import { useTheme } from "@/lib/theme-context";
import { fontMono, tokens } from "@/lib/theme-tokens";

export function LangSwitcher() {
  const { locale, setLocale } = useLocale();
  const { theme } = useTheme();
  const mono = theme === "mono";

  return (
    <div
      style={{
        display: "flex",
        border: mono
          ? `1px solid ${tokens.background.tertiary}`
          : `1.5px solid ${tokens.text.primary}`,
        borderRadius: "var(--radius-pill, 999px)",
        padding: 2,
        gap: 1,
      }}
    >
      {(["nl", "en"] as Locale[]).map((lang) => (
        <button
          key={lang}
          onClick={() => setLocale(lang)}
          style={{
            padding: "2px 9px",
            fontFamily: fontMono,
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: mono ? 0 : 1.5,
            textTransform: "uppercase" as const,
            background: locale === lang ? tokens.text.primary : "transparent",
            color:
              locale === lang
                ? tokens.background.primary
                : mono
                  ? tokens.text.secondary
                  : tokens.text.primary,
            border: "none",
            borderRadius: "var(--radius-pill, 999px)",
            cursor: "pointer",
            lineHeight: 1.6,
          }}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
