"use client";
import { t } from "@/lib/i18n";
import { fontMono, fontSerif, tokens } from "@/lib/theme-tokens";
import * as Dialog from "@radix-ui/react-dialog";

interface Props {
  /** Distance of the trip waiting for confirmation; null: closed. */
  km: number | null;
  mono: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// Above the trip sheet (z-index 49/50) it opens from.
const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.45)",
  zIndex: 60,
};

const button = (mono: boolean, primary: boolean): React.CSSProperties => ({
  flex: 1,
  padding: "10px 12px",
  fontFamily: mono ? fontSerif : fontMono,
  fontSize: mono ? 14 : 10,
  fontWeight: 700,
  letterSpacing: mono ? 0 : 2,
  textTransform: mono ? "none" : "uppercase",
  cursor: "pointer",
  borderRadius: mono ? "var(--radius-pill, 999px)" : 0,
  border: `${mono ? 1 : 1.5}px solid ${primary ? tokens.accent : tokens.paperDark}`,
  background: primary ? tokens.accent : "transparent",
  color: primary ? "#fff" : tokens.ink,
});

/** In-app confirmation for a trip of more than 1,000 km. */
export function KmConfirmDialog({ km, mono, onConfirm, onCancel }: Props) {
  return (
    <Dialog.Root open={km !== null} onOpenChange={(open) => !open && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay style={overlay} />
        <Dialog.Content
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(92%, 360px)",
            zIndex: 61,
            background: tokens.paper,
            border: mono ? `1px solid ${tokens.paperDark}` : `1.5px solid ${tokens.ink}`,
            borderRadius: mono ? "var(--radius-md, 10px)" : 0,
            padding: "18px 16px 16px",
          }}
        >
          <Dialog.Title
            style={{
              margin: "0 0 8px",
              fontFamily: mono ? fontSerif : fontMono,
              fontSize: mono ? 17 : 11,
              fontWeight: 700,
              letterSpacing: mono ? 0 : 2,
              textTransform: mono ? "none" : "uppercase",
              color: tokens.ink,
            }}
          >
            {t("form.km_over_limit_title")}
          </Dialog.Title>
          <Dialog.Description
            style={{ margin: "0 0 16px", fontFamily: fontSerif, fontSize: 15, color: tokens.ink }}
          >
            {t("form.km_over_limit_text", { km: km ?? 0 })}
          </Dialog.Description>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={onCancel} style={button(mono, false)}>
              {t("form.km_over_limit_back")}
            </button>
            <button type="button" onClick={onConfirm} style={button(mono, true)}>
              {t("form.km_over_limit_confirm")}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
