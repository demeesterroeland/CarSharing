"use client";
import { useT } from "@/components/locale-provider";
import { fontMono, tokens } from "@/lib/theme-tokens";

export function PendingBadge() {
  const t = useT();
  return (
    <span
      title={t("offline.pending_tooltip")}
      style={{
        display: "inline-block",
        padding: "1px 6px",
        fontFamily: fontMono,
        fontSize: 8,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        color: tokens.accent.warning,
        border: `1px dashed ${tokens.accent.warning}`,
        marginLeft: 6,
        verticalAlign: "middle",
      }}
    >
      ↻ {t("offline.pending")}
    </span>
  );
}
