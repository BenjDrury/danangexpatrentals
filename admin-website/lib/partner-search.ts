/** Accent-insensitive text, so "Nguyen Dang" finds "Nguyễn Đặng". */
function fold(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
}

/** 0905…, +84 905… and 84905… should all find the same number. */
function phoneVariants(query: string): string[] {
  if (!/^\+?[\d\s().-]+$/.test(query)) return [];
  const digits = query.replace(/\D/g, "").replace(/^00/, "");
  if (digits.length < 3) return [];
  const out = [digits];
  if (digits.startsWith("0")) out.push(digits.slice(1));
  else if (digits.startsWith("84") && digits.length >= 6) out.push(digits.slice(2));
  return out;
}

export function matchesContact(
  query: string,
  texts: (string | null | undefined)[],
  phones: (string | null | undefined)[]
): boolean {
  // Numbers copied from WhatsApp are wrapped in invisible direction marks.
  const q = query.replace(/\p{Cf}/gu, "").trim();
  if (!q) return true;
  const variants = phoneVariants(q);
  if (variants.length) {
    const hit = phones.some((p) => {
      const d = (p ?? "").replace(/\D/g, "");
      return d && variants.some((v) => d.includes(v));
    });
    if (hit) return true;
  }
  const hay = fold([...texts, ...phones].filter(Boolean).join(" \n "));
  return fold(q).split(/\s+/).every((word) => hay.includes(word));
}
