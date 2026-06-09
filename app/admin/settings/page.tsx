"use client";
import { useT } from "@/components/locale-provider";
import { useAdminSettings, useSaveAdminSettings } from "@/hooks/use-admin-settings";
import { fontMono, fontSerif, tokens } from "@/lib/theme-tokens";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, Perf } from "../_shared";

export default function AdminSettingsPage() {
  const t = useT();
  const { data, isLoading } = useAdminSettings();
  const saveBankAccount = useSaveAdminSettings();
  const saveCalendar = useSaveAdminSettings();
  const [bankAccount, setBankAccount] = useState("");
  const [calendarId, setCalendarId] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [testStatus, setTestStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [backfillStatus, setBackfillStatus] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [backfilling, setBackfilling] = useState(false);

  useEffect(() => {
    if (data) {
      setBankAccount(data.coop_bank_account);
      setCalendarId(data.google_calendar_id ?? "");
      // Never pre-fill the token — user must re-enter to change it
    }
  }, [data]);

  const dirty = data ? bankAccount !== data.coop_bank_account : false;
  const calendarDirty = data
    ? calendarId !== (data.google_calendar_id ?? "") || refreshToken !== ""
    : false;

  const inputStyle = {
    width: "100%",
    padding: "8px 10px",
    fontFamily: fontMono,
    fontSize: 12,
    background: tokens.background.tertiary,
    color: tokens.text.primary,
    outline: "none",
    boxSizing: "border-box" as const,
    letterSpacing: 1,
  };

  const labelStyle = {
    fontFamily: fontMono,
    fontSize: 9,
    color: tokens.text.secondary,
    letterSpacing: 1,
    marginBottom: 4,
  };

  return (
    <div style={{ padding: 16, maxWidth: 480 }}>
      <div
        style={{
          fontFamily: fontMono,
          fontSize: 9,
          color: tokens.text.secondary,
          letterSpacing: 2,
          textTransform: "uppercase",
          marginBottom: 12,
        }}
      >
        {t("settings.title")}
      </div>

      <Card>
        <div
          style={{
            fontFamily: fontSerif,
            fontSize: 14,
            fontWeight: 700,
            color: tokens.text.primary,
            marginBottom: 12,
          }}
        >
          {t("settings.bank_title")}
        </div>
        <div
          style={{
            fontFamily: fontMono,
            fontSize: 9,
            color: tokens.text.secondary,
            letterSpacing: 1,
            marginBottom: 8,
          }}
        >
          {t("settings.bank_hint")}
        </div>

        <Perf margin="0 0 12px" />

        {isLoading ? (
          <div style={{ fontFamily: fontMono, fontSize: 10, color: tokens.text.secondary }}>…</div>
        ) : (
          <>
            <input
              type="text"
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              placeholder="BE12 3456 7890 1234"
              style={{
                ...inputStyle,
                border: `1.5px solid ${dirty ? tokens.text.primary : tokens.background.tertiary}`,
              }}
            />
            <button
              onClick={() =>
                saveBankAccount.mutate(
                  { coop_bank_account: bankAccount },
                  { onSuccess: () => toast.success(t("action.saved")) }
                )
              }
              disabled={!dirty || saveBankAccount.isPending}
              style={{
                marginTop: 10,
                width: "100%",
                padding: "8px",
                fontFamily: fontMono,
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                background: dirty ? tokens.text.primary : tokens.background.tertiary,
                color: dirty ? tokens.background.primary : tokens.text.tertiary,
                border: "none",
                cursor: dirty ? "pointer" : "default",
              }}
            >
              {saveBankAccount.isPending
                ? t("action.saving")
                : saveBankAccount.isSuccess && !dirty
                  ? t("action.saved")
                  : t("action.save")}
            </button>
          </>
        )}
      </Card>

      <div style={{ marginTop: 16 }}>
        <Card>
          <div
            style={{
              fontFamily: fontSerif,
              fontSize: 14,
              fontWeight: 700,
              color: tokens.text.primary,
              marginBottom: 12,
            }}
          >
            {t("settings.calendar_title")}
          </div>
          <div
            style={{
              fontFamily: fontMono,
              fontSize: 9,
              color: tokens.text.secondary,
              letterSpacing: 1,
              marginBottom: 8,
            }}
          >
            {t("settings.calendar_hint")}
          </div>

          {!isLoading && data && !data.env_credentials_ok && (
            <div
              style={{
                fontFamily: fontMono,
                fontSize: 10,
                color: tokens.accent.warning,
                background: tokens.surface.warning,
                border: `1px solid ${tokens.surface.warningBorder}`,
                padding: "8px 10px",
                marginBottom: 12,
                lineHeight: 1.5,
              }}
            >
              {t("settings.env_warning")}
            </div>
          )}

          {isLoading ? (
            <div style={{ fontFamily: fontMono, fontSize: 10, color: tokens.text.secondary }}>
              …
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 12 }}>
                <div style={labelStyle}>{t("settings.calendar_id_label")}</div>
                <input
                  type="text"
                  name="google-calendar-id"
                  id="google-calendar-id"
                  value={calendarId}
                  onChange={(e) => setCalendarId(e.target.value)}
                  placeholder="abc123@group.calendar.google.com"
                  autoComplete="off"
                  data-1p-ignore
                  data-lpignore="true"
                  data-bwignore
                  data-form-type="other"
                  style={{
                    ...inputStyle,
                    border: `1.5px solid ${calendarDirty ? tokens.text.primary : tokens.background.tertiary}`,
                  }}
                />
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={labelStyle}>{t("settings.token_label")}</div>
                <div style={{ position: "relative" }}>
                  <input
                    type={showToken ? "text" : "password"}
                    name="google-oauth-refresh-token"
                    id="google-oauth-refresh-token"
                    value={refreshToken}
                    onChange={(e) => setRefreshToken(e.target.value)}
                    placeholder={
                      data?.google_oauth_refresh_token
                        ? t("settings.token_stored")
                        : t("settings.token_empty")
                    }
                    autoComplete="off"
                    data-1p-ignore
                    data-lpignore="true"
                    data-bwignore
                    data-form-type="other"
                    style={{
                      ...inputStyle,
                      paddingRight: 32,
                      border: `1.5px solid ${calendarDirty ? tokens.text.primary : tokens.background.tertiary}`,
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showToken ? t("settings.token_hide") : t("settings.token_show")}
                    onClick={() => setShowToken((v) => !v)}
                    style={{
                      position: "absolute",
                      right: 8,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      color: tokens.text.secondary,
                      display: "flex",
                    }}
                  >
                    {showToken ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <button
                onClick={() =>
                  saveCalendar.mutate(
                    {
                      google_calendar_id: calendarId,
                      ...(refreshToken !== "" && { google_oauth_refresh_token: refreshToken }),
                    },
                    {
                      onSuccess: () => {
                        setRefreshToken("");
                        toast.success(t("action.saved"));
                      },
                    }
                  )
                }
                disabled={!calendarDirty || saveCalendar.isPending}
                style={{
                  marginTop: 10,
                  width: "100%",
                  padding: "8px",
                  fontFamily: fontMono,
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  background: calendarDirty ? tokens.text.primary : tokens.background.tertiary,
                  color: calendarDirty ? tokens.background.primary : tokens.text.tertiary,
                  border: "none",
                  cursor: calendarDirty ? "pointer" : "default",
                }}
              >
                {saveCalendar.isPending
                  ? t("action.saving")
                  : saveCalendar.isSuccess && !calendarDirty
                    ? t("action.saved")
                    : t("action.save")}
              </button>
              <button
                type="button"
                disabled={testing}
                onClick={async () => {
                  setTesting(true);
                  setTestStatus(null);
                  try {
                    const res = await fetch("/api/admin/calendar-test");
                    const body = (await res.json()) as
                      | { ok: true; summary: string }
                      | { ok: false; error: string };
                    if (body.ok) {
                      setTestStatus({
                        ok: true,
                        message: t("settings.test_ok").replace("{name}", body.summary),
                      });
                    } else {
                      const errorMap: Record<string, string> = {
                        no_calendar_id: t("settings.test_no_id"),
                        no_token: t("settings.test_no_token"),
                        no_env_credentials: t("settings.test_no_env"),
                        invalid_client: t("settings.test_invalid_client"),
                        invalid_grant: t("settings.test_invalid_grant"),
                        calendar_not_found: t("settings.test_not_found"),
                        calendar_no_access: t("settings.test_no_access"),
                        no_write_access: t("settings.test_no_write"),
                      };
                      const msg =
                        errorMap[body.error] ??
                        t("settings.test_fail").replace("{error}", body.error);
                      setTestStatus({ ok: false, message: msg });
                    }
                  } catch {
                    setTestStatus({
                      ok: false,
                      message: t("settings.test_fail").replace("{error}", "network error"),
                    });
                  } finally {
                    setTesting(false);
                  }
                }}
                style={{
                  marginTop: 8,
                  width: "100%",
                  padding: "8px",
                  fontFamily: fontMono,
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  background: "none",
                  color: testing ? tokens.text.tertiary : tokens.text.secondary,
                  border: `1px solid ${tokens.background.tertiary}`,
                  cursor: testing ? "not-allowed" : "pointer",
                }}
              >
                {testing ? "…" : t("settings.test")}
              </button>
              {testStatus && (
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: fontMono,
                    fontSize: 10,
                    color: testStatus.ok ? tokens.accent.success : tokens.accent.danger,
                    letterSpacing: 0.5,
                    lineHeight: 1.5,
                  }}
                >
                  {testStatus.message}
                </div>
              )}
              <button
                type="button"
                disabled={backfilling}
                onClick={async () => {
                  setBackfilling(true);
                  setBackfillStatus(null);
                  try {
                    const csrfToken = document.cookie.match(/csrf-token=([^;]+)/)?.[1] ?? "";
                    const res = await fetch("/api/admin/calendar-backfill", {
                      method: "POST",
                      headers: { "x-csrf-token": csrfToken },
                    });
                    const body = (await res.json()) as
                      | { ok: true; synced: number; failed: number; total: number }
                      | { ok: false; error: string };
                    if (body.ok) {
                      setBackfillStatus({
                        ok: true,
                        message: `${body.synced}/${body.total} reserveringen gesynchroniseerd${body.failed > 0 ? ` (${body.failed} mislukt)` : ""}`,
                      });
                    } else {
                      setBackfillStatus({ ok: false, message: `Fout: ${body.error}` });
                    }
                  } catch {
                    setBackfillStatus({ ok: false, message: "Netwerkfout" });
                  } finally {
                    setBackfilling(false);
                  }
                }}
                style={{
                  marginTop: 8,
                  width: "100%",
                  padding: "8px",
                  fontFamily: fontMono,
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  background: "none",
                  color: backfilling ? tokens.text.tertiary : tokens.text.secondary,
                  border: `1px solid ${tokens.background.tertiary}`,
                  cursor: backfilling ? "not-allowed" : "pointer",
                }}
              >
                {backfilling ? "…" : t("settings.backfill")}
              </button>
              {backfillStatus && (
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: fontMono,
                    fontSize: 10,
                    color: backfillStatus.ok ? tokens.accent.success : tokens.accent.danger,
                    letterSpacing: 0.5,
                    lineHeight: 1.5,
                  }}
                >
                  {backfillStatus.message}
                </div>
              )}
              <Link
                href="/admin/calendar-log"
                style={{
                  display: "block",
                  marginTop: 8,
                  textAlign: "center",
                  padding: "8px",
                  fontFamily: fontMono,
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: tokens.text.secondary,
                  border: `1px solid ${tokens.background.tertiary}`,
                  textDecoration: "none",
                }}
              >
                {t("settings.view_sync_log")}
              </Link>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
