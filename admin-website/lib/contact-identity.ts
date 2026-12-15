/** Normalised identifiers used to tell that two records are the same person. */

/** `p:<digits>` with Vietnamese "0912…" and "+84 912…" treated as the same number. */
export function phoneId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length >= 9 && d.length <= 11) d = `84${d.slice(1)}`;
  return d.length >= 8 ? `p:${d}` : null;
}

/** `e:<lowercased email>`. */
export const emailId = (raw: string | null | undefined) =>
  raw && raw.includes("@") ? `e:${raw.trim().toLowerCase()}` : null;

/** Union-find helper: groups indexes whose identifier sets overlap. */
export function groupByIdentity(idents: Set<string>[]): number[][] {
  const parent = idents.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const owner = new Map<string, number>();
  idents.forEach((set, i) => {
    for (const id of set) {
      const o = owner.get(id);
      if (o === undefined) owner.set(id, i);
      else parent[find(i)] = find(o);
    }
  });
  const groups = new Map<number, number[]>();
  idents.forEach((_, i) => {
    const r = find(i);
    groups.set(r, [...(groups.get(r) ?? []), i]);
  });
  return [...groups.values()];
}
