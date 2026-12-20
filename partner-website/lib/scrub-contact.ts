/** Free text can hold a phone number or email. Replace them so they are never shown or stored. */
export function scrubContact(text: string | null | undefined, max = 220): string | null {
  const cleaned = (text ?? "")
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "…")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "…")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return null;
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned;
}
