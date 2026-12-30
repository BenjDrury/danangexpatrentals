import { LANG_COOKIE } from "@/lib/i18n";
import "server-only";
import { cookies } from "next/headers";
import { RENTER_ASKED_COOKIE } from "@/lib/renter/constants";

/** Partner Studio holds the key that can create accounts, so it sends the email (/api/renter-login-link). */
export function partnerAppUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_PARTNER_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  return process.env.NODE_ENV === "production" ? "https://partner.danangexpatrentals.com" : "http://localhost:3002";
}

/**
 * Asks for a sign-in email. True means the request was accepted, not that the address is known: nobody on
 * this side learns that. Never throws, so a request form can call it after saving the request.
 */
export async function requestLoginLink(email: string): Promise<boolean> {
  try {
    const lang = (await cookies()).get(LANG_COOKIE)?.value === "vi" ? "vi" : "en";
    const res = await fetch(`${partnerAppUrl()}/api/renter-login-link`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, lang }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      (await cookies()).set(RENTER_ASKED_COOKIE, "1", {
        path: "/sign-in",
        sameSite: "lax",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60,
      });
    }
    if (!res.ok) console.error("Renter login link request failed:", res.status);
    return res.ok;
  } catch (e) {
    console.error("Renter login link request failed:", e);
    return false;
  }
}
