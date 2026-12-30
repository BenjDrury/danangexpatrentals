/**
 * An open request as anyone may see it. Only facts we work out ourselves: never the renter's own words, an id, an
 * exact date, or a way to reach them. Renters type names and family details into every field of the form.
 */
export type OpenRequest = {
  /** Area ids. */
  areas: string[];
  /** "now", or the month as 2027-03. */
  move: string | null;
  stay: "short" | "medium" | "half" | "long" | null;
  /** USD a month, rounded: what they said they can pay. */
  budget: { min: number | null; max: number | null } | null;
  /** The homes they asked about, rounded: USD a month and bedrooms. */
  homes: { min: number | null; max: number | null; bedrooms: number[] } | null;
};
