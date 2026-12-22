/** Digits with country code, as wa.me needs them. A local Vietnamese number (0905…) gets +84. */
export function internationalDigits(raw: string | null | undefined): string | null {
  let digits = (raw ?? "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (/^0\d{9}$/.test(digits)) digits = `84${digits.slice(1)}`;
  return digits.length >= 8 ? digits : null;
}

export function whatsappHref(raw: string | null | undefined, text?: string): string | null {
  const digits = internationalDigits(raw);
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function zaloHref(raw: string | null | undefined): string | null {
  const digits = internationalDigits(raw);
  return digits ? `https://zalo.me/${digits}` : null;
}
