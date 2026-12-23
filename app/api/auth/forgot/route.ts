import { resolveBaseUrl } from "@/lib/base-url";
import { getDb } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { createAuthToken, getPersonByEmail } from "@/lib/queries/people";
import { checkRateLimit } from "@/lib/rate-limit";
import { withTenant } from "@/lib/tenant-context";
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

const Schema = z.object({ email: z.string().email() });

/**
 * Requests a password-reset link. Always responds 200 with no body details so
 * the endpoint cannot be used to enumerate which emails have accounts.
 */
export const POST = withTenant(async (req: Request) => {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(`${ip}:/api/auth/forgot`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "too_many_requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let email: string;
  try {
    email = Schema.parse(await req.json()).email;
  } catch {
    // Bad input still returns ok — no enumeration, no validation oracle.
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  const person = getPersonByEmail(db, email);
  if (person) {
    const token = randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
    createAuthToken(db, person.id, token, expiresAt, "reset");
    const baseUrl = resolveBaseUrl(req);
    const url = `${baseUrl}/reset/${token}`;
    await sendMail({
      to: email,
      subject: "Reset your CarSharing password",
      text: `Open this link to set a new password (valid for 1 hour):\n\n${url}\n\nIf you did not request this, you can ignore this email.`,
    });
  }

  return NextResponse.json({ ok: true });
});
