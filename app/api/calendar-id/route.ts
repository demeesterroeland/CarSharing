import { getDb } from "@/lib/db";
import { getSetting } from "@/lib/queries/settings";
import { withTenant } from "@/lib/tenant-context";
import { NextResponse } from "next/server";

export const GET = withTenant((_req: Request) => {
  const db = getDb();
  const calendarId = getSetting(db, "google_calendar_id");
  return NextResponse.json({ calendarId: calendarId || null });
});
