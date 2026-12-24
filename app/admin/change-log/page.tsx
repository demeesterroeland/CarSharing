"use client";
import { useLocale, useT } from "@/components/locale-provider";
import { apiFetch } from "@/lib/api/client";
import type { MessageKey, TFunction } from "@/lib/i18n";
import { fmtMoney, fontMono, fontSerif, tokens } from "@/lib/theme-tokens";
import type { ChangeLogRow, FinancialValues } from "@/types/change-log";
import { useQuery } from "@tanstack/react-query";
import { Card } from "../_shared";

const PERCENT = ["discount", "discount_long"];

function show(field: string, value: string | number | null, t: TFunction): string {
  if (value === null || value === "") return "—";
  if (field === "settled_outside") return t(value ? "log.yes" : "log.no");
  if (typeof value === "number" && field === "amount") {
    return (value < 0 ? "−" : "") + fmtMoney(value);
  }
  if (typeof value === "number" && PERCENT.includes(field)) {
    return `${Number((value * 100).toFixed(2)).toLocaleString("nl-BE")}%`;
  }
  if (typeof value === "number" && field === "price_per_km") {
    return `€\u00a0${value.toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  }
  return String(value);
}

const label = (field: string, t: TFunction) => t(`log.field.${field}` as MessageKey);

/** Which entry it was: the values that did not change, or all values of a deleted one. */
function describe(values: FinancialValues, skip: string[], t: TFunction): string {
  return Object.entries(values)
    .filter(([field]) => !skip.includes(field))
    .map(([field, value]) => `${label(field, t)} ${show(field, value, t)}`)
    .join(" · ");
}

function Entry({ row }: { row: ChangeLogRow }) {
  const t = useT();
  const { locale } = useLocale();
  const { before, after } = row;
  const changed =
    before && after ? Object.keys(after).filter((field) => before[field] !== after[field]) : [];
  const when = new Date(row.created_at.replace(" ", "T") + "Z").toLocaleString(
    locale === "nl" ? "nl-BE" : "en-GB",
    { dateStyle: "medium", timeStyle: "short" }
  );
  const small: React.CSSProperties = {
    fontFamily: fontMono,
    fontSize: 10,
    lineHeight: 1.6,
    color: tokens.inkDim,
  };
  return (
    <li style={{ padding: "10px 0", borderTop: `1px solid ${tokens.paperDark}` }}>
      <div style={small}>
        {when} · {row.actor_name || "—"}
      </div>
      <div style={{ fontFamily: fontSerif, fontSize: 15, fontWeight: 600, color: tokens.ink }}>
        {t(`log.entity.${row.entity}` as MessageKey)}{" "}
        {row.entity === "year" ? row.entity_id : `#${row.entity_id}`}{" "}
        <span style={{ color: row.action === "delete" ? tokens.accent : tokens.ink }}>
          {t(`log.action.${row.action}` as MessageKey)}
        </span>
      </div>
      {before && after && (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {changed.map((field) => (
            <li key={field} style={{ ...small, color: tokens.ink }}>
              {label(field, t)}: {show(field, before[field], t)} → {show(field, after[field], t)}
            </li>
          ))}
        </ul>
      )}
      {before && <div style={small}>{describe(before, changed, t)}</div>}
    </li>
  );
}

export default function ChangeLogPage() {
  const t = useT();
  const { data, isLoading, error } = useQuery<ChangeLogRow[]>({
    queryKey: ["admin", "change-log"],
    queryFn: () => apiFetch<ChangeLogRow[]>("/api/admin/change-log"),
  });
  const note: React.CSSProperties = { fontFamily: fontMono, fontSize: 10, color: tokens.inkDim };

  return (
    <div style={{ padding: "12px 0 40px" }}>
      <Card>
        <h2 style={{ fontFamily: fontSerif, fontSize: 16, color: tokens.ink, margin: 0 }}>
          {t("log.title")}
        </h2>
        <p style={{ ...note, lineHeight: 1.5, margin: "6px 0 12px" }}>{t("log.intro")}</p>
        {isLoading && <div style={note}>…</div>}
        {error && <div style={{ ...note, color: tokens.accent }}>{error.message}</div>}
        {data?.length === 0 && <div style={note}>{t("log.empty")}</div>}
        {data && data.length > 0 && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {data.map((row) => (
              <Entry key={row.id} row={row} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
