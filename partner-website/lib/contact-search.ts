type Searchable = {
  name: string;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  notes?: string | null;
};

/** Lower case without accents, so "nguyen" finds "Nguyễn". */
function fold(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();
}

export function matchesContact(c: Searchable, listingTitles: string | undefined, query: string): boolean {
  const q = fold(query.trim());
  if (!q) return true;
  const text = [c.name, c.phone, c.whatsapp, c.email, c.notes, listingTitles].filter(Boolean).join(" ");
  if (fold(text).includes(q)) return true;
  // Numbers: ignore spaces and punctuation, and a leading 0 so local and +84 forms both match.
  if (!/^[\d\s+().-]+$/.test(q)) return false;
  const digits = q.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 3) return false;
  return [c.phone, c.whatsapp].some((n) => (n ?? "").replace(/\D/g, "").includes(digits));
}
