/**
 * Checks how a renter can be reached: an email address or a WhatsApp number, one is enough.
 * Used by the request forms (before sending) and by the server action.
 */
type Message = { en: string; vi: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const CONTACT_ERRORS = {
  none: {
    en: "Leave your email or your WhatsApp number, so we can reply.",
    vi: "Hãy để lại email hoặc số WhatsApp để chúng tôi trả lời bạn.",
  },
  email: {
    en: "Check your email address.",
    vi: "Hãy kiểm tra lại địa chỉ email.",
  },
  whatsapp: {
    en: "Start your WhatsApp number with the country code, like +84 912 345 678.",
    vi: "Hãy nhập số WhatsApp kèm mã quốc gia, ví dụ +84 912 345 678.",
  },
  account: {
    en: "An account needs an email address. Add yours, or untick the account box.",
    vi: "Tài khoản cần có email. Hãy thêm email, hoặc bỏ chọn ô tạo tài khoản.",
  },
} satisfies Record<string, Message>;

/**
 * "+<country code><number>", or null when we can't tell the country. A number without a country code
 * counts only when it is a Vietnamese mobile number; any other one would reach a stranger.
 */
export function internationalNumber(raw: string): string | null {
  // "+44 (0)7911…": the 0 is not dialled from abroad.
  const text = raw.trim().replace(/\(0\)/g, "");
  if (/[^\d\s().+\-/]/.test(text)) return null;
  const digits = text.replace(/\D/g, "");
  const abroad = text.startsWith("+") ? digits : digits.startsWith("00") ? digits.slice(2) : null;
  if (abroad !== null) return /^[1-9]\d{7,14}$/.test(abroad) ? `+${abroad}` : null;
  if (/^0[35789]\d{8}$/.test(digits)) return `+84${digits.slice(1)}`;
  if (/^84[35789]\d{8}$/.test(digits)) return `+${digits}`;
  return null;
}

export type RequestContact =
  | { ok: true; email: string | null; whatsapp: string | null }
  | { ok: false; error: Message };

export function checkRequestContact(formData: FormData): RequestContact {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const email = text("email") || null;
  const whatsapp = text("whatsapp") || null;
  if (!email && !whatsapp) return { ok: false, error: CONTACT_ERRORS.none };
  if (email && !EMAIL_RE.test(email)) return { ok: false, error: CONTACT_ERRORS.email };
  const number = whatsapp ? internationalNumber(whatsapp) : null;
  // With an email we can still ask for the right number, so it never stops the request.
  if (!email && !number) return { ok: false, error: CONTACT_ERRORS.whatsapp };
  if (!email && formData.get("create_account") === "on") return { ok: false, error: CONTACT_ERRORS.account };
  return { ok: true, email, whatsapp: number ?? whatsapp };
}
