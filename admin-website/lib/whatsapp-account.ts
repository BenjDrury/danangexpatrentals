// WhatsApp-only partner accounts: Supabase auth needs an email, so the number becomes a
// placeholder address on a subdomain with no mailbox. Never send mail to it.
// Keep in sync with the copy in the other app (admin-website / partner-website lib/whatsapp-account.ts).
export const WA_LOGIN_DOMAIN = "wa.danangexpatrentals.com";

/** Digits with country code. A leading single 0 is read as a Vietnamese number. */
export function normalizeWhatsApp(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (!trimmed.startsWith("+") && digits.startsWith("0")) digits = `84${digits.slice(1)}`;
  return digits.length >= 9 && digits.length <= 15 ? digits : null;
}

export const whatsappLoginEmail = (digits: string) => `${digits}@${WA_LOGIN_DOMAIN}`;

export const isWhatsAppLoginEmail = (email: string) =>
  email.trim().toLowerCase().endsWith(`@${WA_LOGIN_DOMAIN}`);

/** What a person types to sign in: an email, or their WhatsApp number. */
export function toLoginEmail(input: string): string {
  const value = input.trim();
  if (value.includes("@")) return value;
  const digits = normalizeWhatsApp(value);
  return digits ? whatsappLoginEmail(digits) : value;
}

/** Show "+84…" instead of the placeholder address. */
export const displayLogin = (email: string) =>
  isWhatsAppLoginEmail(email) ? `+${email.split("@")[0]}` : email;
