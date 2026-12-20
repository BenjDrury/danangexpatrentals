import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed links that let a realtor answer "still available?" for ONE listing straight from an
 * email, without signing in. The link opens a page; nothing changes until they press a button
 * (mail scanners open links on their own).
 *
 * No table: the token carries the listing, company, person and expiry, signed with a key derived
 * from CRON_SECRET.
 */

export const QUICK_LINK_DAYS = 14;

export type QuickLinkClaims = {
  listingId: string;
  companyId: string;
  userId: string;
  /** Expiry, seconds since epoch. */
  exp: number;
};

function signingKey(): Buffer | null {
  const secret = process.env.QUICK_LINK_SECRET || process.env.CRON_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update("partner-quick-links:v1").digest();
}

function sign(payload: string, key: Buffer): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function quickLinksAvailable(): boolean {
  return signingKey() !== null;
}

export function createQuickLinkToken(
  claims: Omit<QuickLinkClaims, "exp">,
  now = Date.now(),
): string | null {
  const key = signingKey();
  if (!key) return null;
  const full: QuickLinkClaims = { ...claims, exp: Math.floor(now / 1000) + QUICK_LINK_DAYS * 86400 };
  const payload = Buffer.from(
    JSON.stringify([full.listingId, full.companyId, full.userId, full.exp]),
  ).toString("base64url");
  return `${payload}.${sign(payload, key)}`;
}

export type QuickLinkCheck =
  | { ok: true; claims: QuickLinkClaims }
  | { ok: false; reason: "invalid" | "expired" };

export function verifyQuickLinkToken(token: string, now = Date.now()): QuickLinkCheck {
  const key = signingKey();
  const [payload, signature] = token.split(".");
  if (!key || !payload || !signature) return { ok: false, reason: "invalid" };

  const expected = Buffer.from(sign(payload, key));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const [listingId, companyId, userId, exp] = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as [string, string, string, number];
    if (![listingId, companyId, userId].every((v) => typeof v === "string" && v) || typeof exp !== "number") {
      return { ok: false, reason: "invalid" };
    }
    if (exp * 1000 < now) return { ok: false, reason: "expired" };
    return { ok: true, claims: { listingId, companyId, userId, exp } };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export function quickLinkUrl(appUrl: string, token: string): string {
  return `${appUrl.replace(/\/$/, "")}/q/${token}`;
}
