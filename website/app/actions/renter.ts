"use server";

import { headers } from "next/headers";
import { rateLimited } from "@/lib/api-utils";
import { MIN_PASSWORD } from "@/lib/renter/constants";
import { requestLoginLink } from "@/lib/renter/login-link";
import { createRenterClient, endRenterSession, getRenter, isStaffAccount, setSignedInHint } from "@/lib/renter/session";

export type RenterActionResult =
  | { ok: true }
  | { ok: false; error: "email" | "busy" | "failed" | "link" | "credentials" | "staff" | "password" | "same" | "session" };

async function tooMany(action: string, max: number, extra = ""): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return rateLimited(`renter:${action}:${ip}:${extra}`, max, 10 * 60_000);
}

function readEmail(value: unknown): string | null {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  return email.length <= 200 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email) ? email : null;
}

/** The answer is the same whether or not we know the address. */
export async function sendLoginLink(rawEmail: string): Promise<RenterActionResult> {
  const email = readEmail(rawEmail);
  if (!email) return { ok: false, error: "email" };
  if (await tooMany("link", 10)) return { ok: false, error: "busy" };
  return (await requestLoginLink(email)) ? { ok: true } : { ok: false, error: "failed" };
}

/** Called by a button, not by opening the page: mail scanners open links and would use them up. */
export async function confirmLoginLink(tokenHash: string): Promise<RenterActionResult> {
  if (typeof tokenHash !== "string" || !/^[\w-]{20,200}$/.test(tokenHash)) return { ok: false, error: "link" };
  if (await tooMany("confirm", 20)) return { ok: false, error: "busy" };
  const supabase = await createRenterClient();
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
  if (error || !data.user) return { ok: false, error: "link" };
  return finishSignIn(supabase, data.user.id);
}

export async function signInWithPassword(rawEmail: string, password: string): Promise<RenterActionResult> {
  const email = readEmail(rawEmail);
  if (!email || typeof password !== "string" || !password) return { ok: false, error: "credentials" };
  if (await tooMany("password", 10)) return { ok: false, error: "busy" };
  const supabase = await createRenterClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.status === 429) return { ok: false, error: "busy" };
  // One answer for "no account", "no password set" and "wrong password".
  if (error || !data.user) return { ok: false, error: "credentials" };
  return finishSignIn(supabase, data.user.id);
}

async function finishSignIn(
  supabase: Awaited<ReturnType<typeof createRenterClient>>,
  userId: string,
): Promise<RenterActionResult> {
  if (await isStaffAccount(supabase, userId)) {
    await endRenterSession();
    return { ok: false, error: "staff" };
  }
  await setSignedInHint();
  return { ok: true };
}

export async function setRenterPassword(password: string): Promise<RenterActionResult> {
  if (!(await getRenter())) return { ok: false, error: "session" };
  if (typeof password !== "string" || password.length < MIN_PASSWORD || password.length > 72) {
    return { ok: false, error: "password" };
  }
  const supabase = await createRenterClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { ok: false, error: "same" };
    if (error.code === "weak_password") return { ok: false, error: "password" };
    // Supabase can ask for a fresh sign-in before a password change.
    if (error.code === "reauthentication_needed" || error.code === "session_not_found") return { ok: false, error: "session" };
    console.error("Renter password:", error.message);
    return { ok: false, error: "failed" };
  }
  // A new password ends the sessions on other devices.
  await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
  return { ok: true };
}

export async function signOutRenter(): Promise<void> {
  await endRenterSession();
}
