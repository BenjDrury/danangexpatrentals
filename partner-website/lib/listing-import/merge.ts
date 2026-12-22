import type { Apartment, PriceCurrency } from "types";
import type { ListingDraft } from "./draft";

/** The listing form's named fields as they are right now. */
export type FormSnapshot = Record<string, string>;

export function readForm(form: HTMLFormElement): FormSnapshot {
  const out: FormSnapshot = {};
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string") out[key] = value;
  });
  // The status is set elsewhere on the page too, so it never counts as typed here.
  delete out.status;
  return out;
}

export function editedFields(before: FormSnapshot, now: FormSnapshot): Set<string> {
  return new Set(Object.keys(now).filter((key) => (before[key] ?? "") !== now[key]));
}

const lines = (value: string | undefined) => (value ?? "").split("\n").filter(Boolean);
const number = (value: string | undefined) => (value ? Number(value) : null);

export function draftFromForm(form: FormSnapshot): ListingDraft {
  return {
    title: form.title,
    description: form.description,
    area_id: form.area_id,
    bedrooms: number(form.bedrooms) ?? undefined,
    bathrooms: number(form.bathrooms),
    size_sqm: number(form.size_sqm),
    property_type: (form.property_type || null) as Apartment["property_type"],
    available_from: form.available_from || null,
    min_lease_months: number(form.min_lease_months),
    deposit_months: number(form.deposit_months),
    agency_fee_months: number(form.agency_fee_months),
    utilities_included: (form.utilities_included || null) as Apartment["utilities_included"],
    features: (form.features ?? "").split(", ").filter(Boolean),
    partner_notes: form.partner_notes || null,
    price_amount: number(form.price_amount),
    price_currency: form.price_currency as PriceCurrency,
    main_image: form.main_image,
    images: lines(form.images),
  };
}

/** `draft`, except that fields the person filled in themselves win. Photos from both are kept. */
export function keepTyped(draft: ListingDraft, now: FormSnapshot, typed: Set<string>): { draft: ListingDraft; kept: boolean } {
  const mine = draftFromForm(now);
  const keep = new Set([...typed].filter((key) => now[key]));
  if (keep.has("price_amount")) keep.add("price_currency");
  else keep.delete("price_currency");

  const photos = keep.has("main_image") || keep.has("images");
  keep.delete("main_image");
  keep.delete("images");

  const out: ListingDraft = { ...draft };
  for (const key of keep) Object.assign(out, { [key]: mine[key as keyof ListingDraft] });
  if (photos) {
    const all = [mine.main_image, ...(mine.images ?? []), draft.main_image, ...(draft.images ?? [])];
    const [main, ...rest] = [...new Set(all.filter((url): url is string => !!url))];
    out.main_image = main;
    out.images = rest;
  }
  return { draft: out, kept: keep.size > 0 || photos };
}
