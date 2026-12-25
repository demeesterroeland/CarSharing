"use client";
import { CarToggle } from "@/components/car-toggle";
import { useLocale } from "@/components/locale-provider";
import { LocationPicker } from "@/components/location-picker";
import { useYearLocked } from "@/hooks/use-locked-years";
import { useMe } from "@/hooks/use-me";
import { usePeople } from "@/hooks/use-people";
import { useLastCarState } from "@/hooks/use-vehicle-state";
import { useCars } from "@/hooks/use-vehicles";
import { monoLabel, paperLabel } from "@/lib/form-styles";
import { selectOnFirstTap } from "@/lib/form-utils";
import { rescaleTripAmount } from "@/lib/formulas";
import { buildMissingLabel, t } from "@/lib/i18n";
import {
  MAX_TRIP_KM,
  applyReading,
  completeEndDigits,
  isReadingChange,
  odometerGap,
  parseReading,
  readingsOrdered,
} from "@/lib/odometer";
import { useOnlineState } from "@/lib/offline/online-state";
import { canChangeDriver, carsForEntry } from "@/lib/permissions";
import { fullNameOf } from "@/lib/person-utils";
import { useTheme } from "@/lib/theme-context";
import { fmtDate, fmtMoney, fontMono, fontSerif, tokens } from "@/lib/theme-tokens";
import type { Trip } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { KmConfirmDialog } from "./km-confirm-dialog";

// A reading is typed in a text field (a number field cannot select its text), so it is a
// string of digits until the form is saved.
const odometer = z.union([z.string(), z.number()]).transform((v, ctx) => {
  const reading = parseReading(v);
  if (reading !== null) return reading;
  ctx.addIssue({ code: "custom", message: t("validation.odometer_required") });
  return z.NEVER;
});

type Readings = { start: number; end: number };

/**
 * End must be above start when a reading changes: always for a new trip, and for an edit
 * only if it moves one, so an old 0 km trip can still be edited in other fields.
 */
const makeSchema = (original: Readings | null) =>
  z
    .object({
      person_id: z.number({ error: t("validation.person_required") }),
      car_id: z.number({ error: t("validation.car_required") }),
      date: z.string().min(1),
      start_odometer: odometer,
      end_odometer: odometer,
      location: z
        .string()
        .nullable()
        .optional()
        .transform((v) => v ?? null),
      gps_coords: z
        .string()
        .nullable()
        .optional()
        .transform((v) => v ?? null),
      parking: z
        .string()
        .nullable()
        .optional()
        .transform((v) => v ?? null),
    })
    .refine(
      (d) =>
        !isReadingChange(original, d.start_odometer, d.end_odometer) ||
        readingsOrdered(d.start_odometer, d.end_odometer),
      { path: ["end_odometer"], message: t("validation.end_gt_start") }
    );
type FormInput = z.input<ReturnType<typeof makeSchema>>;
type FormData = z.output<ReturnType<typeof makeSchema>>;

interface Props {
  defaultValues?: Partial<Trip>;
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
  onDelete?: () => void;
  /** When true the form is shown read-only: inputs disabled, save hidden. */
  readOnly?: boolean;
  /** Waits on this device to be sent: can only be deleted. */
  pending?: boolean;
}

const fieldsetReset: React.CSSProperties = {
  border: 0,
  margin: 0,
  padding: 0,
  minInlineSize: "auto",
};

const dashedBox: React.CSSProperties = {
  border: `1.5px dashed ${tokens.paperDark}`,
  padding: "12px 14px",
};
const bigInput: React.CSSProperties = {
  fontFamily: fontSerif,
  fontSize: 28,
  fontWeight: 700,
  color: tokens.ink,
  background: "transparent",
  border: "none",
  outline: "none",
  width: "100%",
  padding: 0,
};

export function TripForm({
  defaultValues,
  onSubmit,
  onCancel,
  onDelete: onDeleteEntry,
  pending = false,
  readOnly: readOnlyEntry = pending,
}: Props) {
  const { data: people = [] } = usePeople();
  const { data: cars = [] } = useCars();
  const { data: me } = useMe();
  const isAddMode = !defaultValues?.id;
  const isAdmin = me?.isAdmin ?? false;
  const yearLocked = useYearLocked();
  const inLockedYear = !pending && !isAddMode && yearLocked(defaultValues?.date);
  const readOnly = readOnlyEntry || inLockedYear;
  const onDelete = inLockedYear ? undefined : onDeleteEntry;
  const ownerOf = (id: number | undefined) => cars.find((c) => c.id === id)?.owner_person_id;
  // For a new entry only an admin chooses the driver; a saved one also the car's owner.
  const canChooseDriver = (newCarId: number | undefined) =>
    isAddMode
      ? isAdmin
      : canChangeDriver(me?.personId, isAdmin, ownerOf(defaultValues?.car_id), ownerOf(newCarId));
  const { theme } = useTheme();
  const mono = theme === "mono";
  const { locale } = useLocale();

  // The readings the form opened with: an edit only needs end above start if it moves one.
  const [original] = useState<Readings | null>(() =>
    defaultValues?.id
      ? { start: defaultValues.start_odometer ?? 0, end: defaultValues.end_odometer ?? 0 }
      : null
  );
  const schema = useMemo(() => makeSchema(original), [original]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormInput, unknown, FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      start_odometer: "",
      end_odometer: "",
      location: null,
      gps_coords: null,
      parking: null,
      ...defaultValues,
    },
  });

  const [start, end, personId, carId, date] = useWatch({
    control,
    name: ["start_odometer", "end_odometer", "person_id", "car_id", "date"],
  });

  // Whether each field holds a value the user typed, or a suggestion that follows the car.
  const typed = useRef({ start: false, end: false });
  const [endTyped, setEndTyped] = useState(false);
  const [endFocused, setEndFocused] = useState(false);
  // Last digits typed in end that are not completed yet (on leaving the field).
  const [endPending, setEndPending] = useState(false);

  const startNum = parseReading(start);
  const endText = String(end ?? "").trim();
  // While digits are pending, check and show the number they will become.
  const endShown = (endPending && completeEndDigits(endText, startNum)) || endText;
  const endNum = parseReading(endShown);
  const readingsKnown = startNum !== null && endNum !== null;
  const ordered = readingsKnown && readingsOrdered(startNum, endNum);
  const orderNeeded = readingsKnown && isReadingChange(original, startNum, endNum);
  const readingsOk = readingsKnown && (ordered || !orderNeeded);
  // On a car where the driver can't be chosen, the entry stays with whom it belongs to.
  const keepDriver = (newCarId: number) => {
    if (defaultValues?.person_id && !isAddMode && !canChooseDriver(newCarId)) {
      setValue("person_id", defaultValues.person_id);
    }
  };
  // Also when the date is moved into a locked year.
  const dateLocked = !pending && yearLocked(date);
  const canSubmit = !!(!dateLocked && personId && carId && date && readingsOk);
  const km = readingsKnown ? Math.max(0, endNum - startNum) : 0;
  // Typed, or an old value that was changed: not the suggestion that equals start.
  const orderError =
    readingsKnown && !ordered && orderNeeded && !endFocused && (endTyped || !isAddMode)
      ? t("validation.end_gt_start")
      : undefined;
  // The error of a failed save goes away as soon as the readings are right again.
  const endMessage = orderError ?? (readingsOk ? undefined : errors.end_odometer?.message);
  const missingLabel = buildMissingLabel([
    !carId && t("field.car"),
    isAdmin && !personId && t("field.driver"),
    !date && t("field.date"),
    !readingsOk && t("field.km"),
  ]);
  const person = people.find((p) => p.id === personId);
  const car = cars.find((c) => c.id === carId);

  const shortKm = Math.min(km, 500);
  const longKm = Math.max(km - 500, 0);
  const disc = person?.discount ?? 0;
  const discLong = person?.discount_long ?? 0;
  const shortAmount = car ? car.price_per_km * shortKm * (1 - disc) : 0;
  const longAmount = car ? car.price_per_km * longKm * (1 - discLong) : 0;
  const amountToday = shortAmount + longAmount;
  // With the same car and driver a saved trip keeps the price it was entered with (as the server).
  const keepsPrice =
    !isAddMode &&
    !pending &&
    car &&
    carId === defaultValues?.car_id &&
    personId === defaultValues?.person_id &&
    defaultValues?.amount !== undefined &&
    defaultValues.km !== undefined;
  const amount = keepsPrice
    ? rescaleTripAmount(
        { km: defaultValues.km as number, amount: defaultValues.amount as number },
        km,
        car.price_per_km,
        disc,
        discLong
      )
    : amountToday;
  // Today's price and discounts don't explain this amount, so they are not shown. Without the
  // driver, whose discount may still load, that is not known yet.
  const earlierPrice = keepsPrice && person && km > 0 && Math.abs(amount - amountToday) >= 0.005;

  // A trip in the past starts at the car's reading on that date; today's uses the latest.
  const readingDate = date && date < new Date().toISOString().slice(0, 10) ? date : undefined;
  // An existing trip never takes its readings from the car.
  const { data: lastState } = useLastCarState(isAddMode ? carId : undefined, readingDate);
  const { online } = useOnlineState();
  const lastReading = lastState?.odometer ?? null;

  // Only the odometer is taken from the car's last state. Its last location is where the
  // previous trip started, while the form asks where the car is parked now (#396).
  // Without a reading (no history, still loading, or failed) a suggestion is empty, so the
  // reading of another date is never left behind.
  useEffect(() => {
    if (!isAddMode || !carId) return;
    const next = applyReading(
      {
        start: String(getValues("start_odometer") ?? ""),
        end: String(getValues("end_odometer") ?? ""),
      },
      typed.current,
      lastReading
    );
    setValue("start_odometer", next.start);
    setValue("end_odometer", next.end);
  }, [lastReading, carId, readingDate, isAddMode, setValue, getValues]);

  // Switching car drops everything of the previous car, typed or not, so no value that
  // belongs to it is left while the new reading loads, or when it never arrives.
  const resetOdometers = () => {
    typed.current = { start: false, end: false };
    setEndTyped(false);
    setEndPending(false);
    setValue("start_odometer", "");
    setValue("end_odometer", "");
  };

  const completeEnd = () => {
    if (!endPending) return;
    setEndPending(false);
    const done = completeEndDigits(String(getValues("end_odometer") ?? "").trim(), startNum);
    if (done) setValue("end_odometer", done);
  };

  useEffect(() => {
    if (isAddMode && me?.personId && !getValues("person_id")) {
      setValue("person_id", me.personId);
    }
  }, [me, isAddMode, setValue, getValues]);

  const digitsOnly = (value: string) => value.replace(/\D/g, "");
  const startReg = register("start_odometer");
  const endReg = register("end_odometer");
  const endMessageId = useId();
  const startProps = {
    ...startReg,
    ...selectOnFirstTap,
    type: "text",
    inputMode: "numeric" as const,
    autoComplete: "off",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.value = digitsOnly(e.target.value);
      typed.current.start = e.target.value !== "";
      // End follows start until the user types an end. Not when editing a trip.
      if (isAddMode && !typed.current.end) setValue("end_odometer", e.target.value);
      return startReg.onChange(e);
    },
  };
  const endProps = {
    ...endReg,
    ...selectOnFirstTap,
    type: "text",
    inputMode: "numeric" as const,
    autoComplete: "off",
    "aria-invalid": Boolean(endMessage),
    "aria-describedby": endMessage ? endMessageId : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.value = digitsOnly(e.target.value);
      typed.current.end = e.target.value !== "";
      setEndTyped(typed.current.end);
      setEndPending(typed.current.end);
      return endReg.onChange(e);
    },
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      selectOnFirstTap.onFocus(e);
      setEndFocused(true);
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      setEndFocused(false);
      completeEnd();
      return endReg.onBlur(e);
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") completeEnd();
    },
  };
  const endIsSuggestion = isAddMode && !endTyped && endText !== "";
  const endColor = endIsSuggestion ? tokens.inkMute : tokens.ink;
  const gap = isAddMode ? odometerGap(start ?? "", lastReading) : null;
  const gapNote =
    gap === null || gap === 0
      ? null
      : gap > 0
        ? t("form.start_gap", { km: gap })
        : t("form.start_below_reading", { km: -gap });
  const [confirmKm, setConfirmKm] = useState<{ data: FormData; km: number } | null>(null);
  // A second tap comes before the dialog closes and would save the trip twice.
  const confirmed = useRef(false);
  const submit = (data: FormData) => {
    const tripKm = data.end_odometer - data.start_odometer;
    const moved = isReadingChange(original, data.start_odometer, data.end_odometer);
    if (tripKm > MAX_TRIP_KM && moved) {
      confirmed.current = false;
      setConfirmKm({ data, km: tripKm });
    } else onSubmit(data);
  };
  const pctShort = Math.round(disc * 100);
  const pctLong = Math.round(discLong * 100);
  const lbl = mono ? monoLabel : paperLabel;

  const rowBorder = mono ? `1px solid ${tokens.paperDark}` : `1.5px dashed ${tokens.paperDark}`;

  return (
    <form
      onSubmit={(e) => {
        if (readOnly) {
          e.preventDefault();
          return;
        }
        // A new trip can wait in the queue; a change to a saved one cannot.
        if (!online && !isAddMode) {
          e.preventDefault();
          toast.error(t("offline.mutation_blocked"));
          return;
        }
        completeEnd();
        handleSubmit(submit)(e);
      }}
      style={{ background: tokens.paperDeep }}
    >
      {/* Top bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          height: 52,
          borderBottom: rowBorder,
          background: tokens.paper,
          position: "sticky",
          top: 0,
          zIndex: 10,
          borderRadius: "14px 14px 0 0",
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label={t("action.close")}
          style={{
            fontFamily: fontMono,
            fontSize: 16,
            fontWeight: 700,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: tokens.ink,
            padding: "0 4px",
            lineHeight: 1,
          }}
        >
          ×
        </button>
        <div
          style={
            mono
              ? {
                  fontFamily: fontSerif,
                  fontSize: 17,
                  fontWeight: 700,
                  color: tokens.ink,
                }
              : {
                  fontFamily: fontMono,
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 3,
                  color: tokens.inkDim,
                  textTransform: "uppercase",
                }
          }
        >
          {!mono && "↦ "}
          {t("form.log_trip")}
        </div>
        {readOnly ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: fontMono,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: tokens.inkMute,
            }}
          >
            <Lock size={13} color={tokens.inkMute} strokeWidth={1.75} />
            {t("form.read_only")}
          </div>
        ) : (
          <div style={{ position: "relative" }} className="submit-wrap">
            <button
              type="submit"
              disabled={!canSubmit}
              style={{
                fontFamily: mono ? fontSerif : fontMono,
                fontSize: mono ? 13 : 9,
                fontWeight: 700,
                letterSpacing: mono ? 0 : 2,
                textTransform: mono ? "none" : "uppercase",
                background: tokens.accent,
                color: "#fff",
                border: "none",
                borderRadius: mono ? "var(--radius-pill, 999px)" : 0,
                padding: mono ? "8px 18px" : "8px 14px",
                cursor: canSubmit && (online || isAddMode) ? "pointer" : "default",
                opacity: canSubmit && (online || isAddMode) ? 1 : 0.35,
              }}
            >
              {mono ? t("action.save") : t("action.save_trip")}
            </button>
            {!canSubmit && (
              <div
                className="submit-tip"
                style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 6px)",
                  background: tokens.ink,
                  color: tokens.paper,
                  fontFamily: fontMono,
                  fontSize: 9,
                  letterSpacing: 1,
                  padding: "5px 8px",
                  whiteSpace: "pre-line",
                  pointerEvents: "none",
                  opacity: 0,
                  transition: "opacity 0.15s",
                  zIndex: 20,
                }}
              >
                {missingLabel}
              </div>
            )}
          </div>
        )}
        <style>{`.submit-wrap:hover .submit-tip, .submit-wrap:focus-within .submit-tip { opacity: 1 !important; }`}</style>
      </div>

      <fieldset disabled={readOnly} style={fieldsetReset}>
        {(readOnly || dateLocked) && (
          <div
            style={{
              padding: "8px 14px",
              fontFamily: fontMono,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 1,
              color: tokens.amber,
              borderBottom: rowBorder,
            }}
          >
            {pending
              ? `↻ ${t("form.pending_hint")}`
              : `🔒 ${t(dateLocked ? "form.year_locked_hint" : "form.read_only_hint")}`}
          </div>
        )}

        {/* Car tabs */}
        <Controller
          name="car_id"
          control={control}
          render={({ field }) => (
            <CarToggle
              cars={carsForEntry(cars, me, defaultValues)}
              value={field.value}
              onChange={(id) => {
                if (id === field.value) return;
                const hadCar = Boolean(field.value);
                field.onChange(id);
                keepDriver(id);
                if (isAddMode && hadCar) resetOdometers();
              }}
            />
          )}
        />

        {/* Driver + Date row */}
        <div style={{ display: "flex", borderBottom: rowBorder }}>
          <div style={{ flex: 1, padding: "10px 14px", borderRight: rowBorder }}>
            {!mono && <span style={lbl}>{t("form.driver")}</span>}
            {canChooseDriver(carId) ? (
              <>
                {mono && <span style={lbl}>{t("form.driver")}</span>}
                <select
                  value={personId ?? ""}
                  onChange={(e) => setValue("person_id", Number(e.target.value))}
                  style={{
                    fontFamily: fontSerif,
                    fontSize: mono ? 19 : 17,
                    fontWeight: mono ? 700 : 600,
                    color: tokens.ink,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    width: "100%",
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  <option value="" disabled>
                    {t("form.select_person_placeholder")}
                  </option>
                  {people
                    .filter((p) => p.active || p.id === defaultValues?.person_id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {fullNameOf(p)}
                      </option>
                    ))}
                </select>
              </>
            ) : mono ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontFamily: fontSerif,
                    fontSize: 19,
                    fontWeight: 700,
                    color: tokens.ink,
                    lineHeight: 1.15,
                  }}
                >
                  {person ? fullNameOf(person) : (me?.shortName ?? "—")}
                </span>
                <Lock
                  size={14}
                  color={tokens.inkMute}
                  strokeWidth={1.75}
                  style={{ flexShrink: 0 }}
                />
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    fontFamily: fontSerif,
                    fontSize: 17,
                    fontWeight: 600,
                    color: tokens.ink,
                  }}
                >
                  {person ? fullNameOf(person) : (me?.shortName ?? "—")}
                </span>
                {(person?.discount ?? 0) > 0 && (
                  <span style={{ color: tokens.accent, fontSize: 13 }}>★</span>
                )}
                <span style={{ fontSize: 13 }}>🔒</span>
              </div>
            )}
          </div>
          <div style={{ flex: 1, padding: "10px 14px" }}>
            {mono ? (
              <div style={{ position: "relative" }}>
                <span style={{ ...monoLabel, marginBottom: 2 }}>{t("form.date")}</span>
                <div
                  style={{
                    fontFamily: fontSerif,
                    fontSize: 17,
                    fontWeight: 700,
                    color: tokens.ink,
                    pointerEvents: "none",
                  }}
                >
                  {date ? fmtDate(date, locale) : "—"}
                </div>
                <input
                  {...register("date")}
                  type="date"
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0.001,
                    cursor: "pointer",
                    width: "100%",
                    height: "100%",
                  }}
                />
              </div>
            ) : (
              <>
                <span style={lbl}>{t("form.date")}</span>
                <input
                  {...register("date")}
                  type="date"
                  style={{
                    fontFamily: fontSerif,
                    fontSize: 17,
                    fontWeight: 600,
                    color: tokens.ink,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    width: "100%",
                    padding: 0,
                    cursor: "pointer",
                  }}
                />
              </>
            )}
          </div>
        </div>
        {!canChooseDriver(carId) && !mono && (
          <div
            style={{
              padding: "6px 14px",
              fontFamily: fontMono,
              fontSize: 9,
              color: tokens.amber,
              letterSpacing: 1,
            }}
          >
            🔒 {t("form.driver_locked_hint")}
          </div>
        )}

        {/* Odometer block */}
        {mono ? (
          <div style={{ padding: "12px 14px 8px" }}>
            <span
              style={{
                fontFamily: fontSerif,
                fontSize: 13,
                fontWeight: 600,
                color: tokens.inkMute,
                display: "block",
                marginBottom: 8,
              }}
            >
              {t("form.odometer_section")}
            </span>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <div style={{ flex: 1 }}>
                <span style={{ ...monoLabel, marginBottom: 2 }}>{t("form.start_km")}</span>
                <input {...startProps} style={{ ...bigInput, fontSize: 26 }} />
              </div>
              <div style={{ textAlign: "center", flexShrink: 0, padding: "0 6px 8px" }}>
                <div style={{ fontFamily: fontMono, fontSize: 11.5, color: tokens.inkMute }}>
                  {km > 0 ? `+${km} km` : "—"}
                </div>
              </div>
              <div style={{ flex: 1, textAlign: "right" }}>
                <span
                  style={{ ...monoLabel, marginBottom: 2, textAlign: "right", display: "block" }}
                >
                  {t("form.end_km")}
                </span>
                <input
                  {...endProps}
                  data-suggestion={endIsSuggestion || undefined}
                  style={{ ...bigInput, fontSize: 26, textAlign: "right", color: endColor }}
                />
              </div>
            </div>
            {endMessage && (
              <div
                id={endMessageId}
                role="alert"
                style={{ fontFamily: fontMono, fontSize: 11, color: tokens.accent, marginTop: 4 }}
              >
                {endMessage}
              </div>
            )}
            {gapNote && (
              <div
                role="status"
                style={{ fontFamily: fontMono, fontSize: 11, color: tokens.amber, marginTop: 4 }}
              >
                {gapNote}
              </div>
            )}
            {!online && isAddMode && (
              <div
                style={{ fontFamily: fontMono, fontSize: 10, color: tokens.amber, marginTop: 4 }}
              >
                {t("form.offline_start_km_hint")}
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              margin: "12px 14px",
              background: tokens.paper,
              border: `1.5px solid ${tokens.paperDark}`,
            }}
          >
            <div
              style={{
                textAlign: "center",
                padding: "8px 0 4px",
                fontFamily: fontMono,
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: 3,
                color: tokens.inkMute,
                textTransform: "uppercase",
                borderBottom: `1px dashed ${tokens.paperDark}`,
              }}
            >
              @ {t("form.odometer_section")}
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "12px 14px", gap: 8 }}>
              <div style={{ flex: 1 }}>
                <span style={{ ...paperLabel, fontSize: 8 }}>{t("form.start_km")}</span>
                <input {...startProps} style={{ ...bigInput, fontSize: 20 }} />
                {!online && isAddMode && (
                  <div
                    style={{
                      fontFamily: fontMono,
                      fontSize: 8,
                      color: tokens.amber,
                      letterSpacing: 1,
                      marginTop: 2,
                      textTransform: "uppercase",
                    }}
                  >
                    {t("form.offline_start_km_hint")}
                  </div>
                )}
              </div>
              <div style={{ textAlign: "center", flexShrink: 0, padding: "0 8px" }}>
                <div
                  style={{
                    fontFamily: fontMono,
                    fontSize: 10,
                    color: tokens.inkMute,
                    letterSpacing: 1,
                    marginBottom: 2,
                  }}
                >
                  {km > 0 ? `${km} KM` : "—"}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    color: endMessage ? tokens.accent : tokens.inkMute,
                  }}
                >
                  →
                </div>
              </div>
              <div style={{ flex: 1, textAlign: "right" }}>
                <span style={{ ...paperLabel, fontSize: 8, textAlign: "right", display: "block" }}>
                  {t("form.end_km")}
                </span>
                <input
                  {...endProps}
                  data-suggestion={endIsSuggestion || undefined}
                  style={{ ...bigInput, fontSize: 20, textAlign: "right", color: endColor }}
                />
                {endMessage && (
                  <div
                    id={endMessageId}
                    role="alert"
                    style={{
                      fontFamily: fontMono,
                      fontSize: 8,
                      color: tokens.accent,
                      letterSpacing: 1,
                    }}
                  >
                    {endMessage}
                  </div>
                )}
              </div>
            </div>
            {gapNote && (
              <div
                role="status"
                style={{
                  padding: "0 14px 10px",
                  fontFamily: fontMono,
                  fontSize: 8,
                  color: tokens.amber,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                }}
              >
                {gapNote}
              </div>
            )}
          </div>
        )}

        {/* Location (GPS + map) */}
        <div style={{ padding: "4px 14px 4px" }}>
          <span style={{ ...lbl, marginBottom: 6 }}>
            {mono ? t("form.parking_short") : t("form.where_parked")}
          </span>
          <Controller
            name="location"
            control={control}
            render={({ field: addrField }) => (
              <Controller
                name="gps_coords"
                control={control}
                render={({ field: coordsField }) => (
                  <LocationPicker
                    address={addrField.value ?? null}
                    coords={coordsField.value ?? null}
                    onAddressChange={(v) => addrField.onChange(v ?? null)}
                    onCoordsChange={(v) => coordsField.onChange(v ?? null)}
                    autoGps={isAddMode}
                  />
                )}
              />
            )}
          />
        </div>

        {/* Parking note */}
        <div style={{ padding: "8px 14px 4px" }}>
          <span style={{ ...lbl, marginBottom: 6 }}>{t("form.parking_note")}</span>
          <div
            style={
              mono
                ? {
                    border: `1px solid ${tokens.paperDark}`,
                    borderRadius: "var(--radius-sm, 6px)",
                    padding: "10px 14px",
                  }
                : { ...dashedBox, padding: "10px 14px" }
            }
          >
            <input
              {...register("parking")}
              type="text"
              placeholder={t("form.parking_placeholder")}
              style={{
                fontFamily: fontSerif,
                fontSize: 16,
                fontWeight: 500,
                color: tokens.ink,
                background: "transparent",
                border: "none",
                outline: "none",
                width: "100%",
                padding: 0,
              }}
            />
          </div>
        </div>

        {/* Breakdown / overzicht — always visible to prevent layout jump */}
        <div
          style={
            mono
              ? {
                  margin: "12px 14px",
                  border: `1px solid ${tokens.paperDark}`,
                  borderRadius: "var(--radius-md, 10px)",
                  padding: "12px 14px",
                }
              : { margin: "12px 14px", ...dashedBox }
          }
        >
          <div
            style={
              mono
                ? {
                    fontFamily: fontSerif,
                    fontSize: 13,
                    fontWeight: 600,
                    color: tokens.inkMute,
                    marginBottom: 10,
                  }
                : {
                    textAlign: "center",
                    fontFamily: fontMono,
                    fontSize: 9,
                    fontWeight: 700,
                    letterSpacing: 3,
                    color: tokens.inkDim,
                    textTransform: "uppercase",
                    marginBottom: 10,
                  }
            }
          >
            {mono ? t("form.breakdown") : `— ${t("form.breakdown")} —`}
          </div>
          {earlierPrice ? (
            <BreakdownRow
              label={t("form.rate_original")}
              value={`€ ${(amount / km).toFixed(2).replace(".", ",")} / km`}
              mono={mono}
            />
          ) : (
            <>
              <BreakdownRow
                label={t("form.rate")}
                value={car ? `€ ${car.price_per_km.toFixed(2).replace(".", ",")} / km` : "—"}
                mono={mono}
                muted={!car}
              />
              <BreakdownRow
                label={t("form.tier_short", { km: String(shortKm), pct: String(pctShort) })}
                value={shortKm > 0 ? fmtMoney(shortAmount) : "—"}
                mono={mono}
                muted={shortKm === 0}
              />
            </>
          )}
          {!earlierPrice && longKm > 0 && (
            <BreakdownRow
              label={t("form.tier_long", { km: String(longKm), pct: String(pctLong) })}
              value={fmtMoney(longAmount)}
              mono={mono}
            />
          )}
          <div
            style={{
              borderTop: mono ? `1px solid ${tokens.paperDark}` : `1px dashed ${tokens.paperDark}`,
              margin: "8px 0",
            }}
          />
          <BreakdownRow
            label={`${mono ? "Totaal" : "TOTAL"} (${km} km)`}
            value={fmtMoney(amount)}
            valueStyle={{ color: tokens.accent, fontSize: mono ? 16 : 15, fontWeight: 700 }}
            mono={mono}
          />
          {car && !earlierPrice && amount < car.price_per_km * km && km > 0 && (
            <div
              style={{
                textAlign: "right",
                fontFamily: fontMono,
                fontSize: mono ? 11 : 9,
                color: tokens.inkMute,
                letterSpacing: mono ? 0 : 1,
                marginTop: 2,
              }}
            >
              − {fmtMoney(car.price_per_km * km - amount)} {t("form.total_discount").toLowerCase()}
            </div>
          )}
        </div>
      </fieldset>
      {onDelete && (
        <div style={{ padding: "0 14px 24px" }}>
          <button
            type="button"
            onClick={() => {
              // Like a change, deleting a saved trip needs a connection.
              if (!online && !pending) toast.error(t("offline.mutation_blocked"));
              else onDelete();
            }}
            style={{
              width: "100%",
              padding: "10px",
              background: "transparent",
              border: mono ? `1px solid ${tokens.accent}` : `1.5px solid ${tokens.accent}`,
              borderRadius: mono ? "var(--radius-pill, 999px)" : 0,
              color: tokens.accent,
              fontFamily: mono ? fontSerif : fontMono,
              fontSize: mono ? 13 : 10,
              fontWeight: 700,
              letterSpacing: mono ? 0 : 2,
              textTransform: mono ? "none" : "uppercase",
              cursor: "pointer",
            }}
          >
            {t("action.delete")}
          </button>
        </div>
      )}
      <div style={{ height: 32 }} />
      <KmConfirmDialog
        km={confirmKm?.km ?? null}
        mono={mono}
        onCancel={() => setConfirmKm(null)}
        onConfirm={() => {
          if (!confirmKm || confirmed.current) return;
          confirmed.current = true;
          onSubmit(confirmKm.data);
          setConfirmKm(null);
        }}
      />
    </form>
  );
}

function BreakdownRow({
  label: lbl,
  value,
  valueStyle,
  mono,
  muted,
}: {
  label: string;
  value: string;
  valueStyle?: React.CSSProperties;
  mono: boolean;
  muted?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        marginBottom: 6,
      }}
    >
      <span
        style={
          mono
            ? { fontFamily: fontMono, fontSize: 11, color: tokens.inkMute }
            : {
                fontFamily: fontMono,
                fontSize: 9,
                color: tokens.inkDim,
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }
        }
      >
        {lbl}
      </span>
      <span
        style={{
          fontFamily: fontMono,
          fontSize: mono ? 13 : 12,
          fontWeight: 700,
          color: muted ? tokens.inkMute : tokens.ink,
          ...valueStyle,
        }}
      >
        {value}
      </span>
    </div>
  );
}
