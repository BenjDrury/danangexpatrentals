import { apartmentSlugUrl } from "@/lib/apartment-slug";

/** WhatsApp-ready message that forwards a renter's request to the realtor behind a listing. */
export function leadForwardMessage(input: {
  companyName: string | null;
  listing: { id: string; title: string; public_slug?: string | null };
  request: { move_date?: string | null; length_of_stay?: string | null; budget_range?: string | null; notes?: string | null } | null;
}): string {
  const r = input.request;
  const facts = [
    r?.move_date?.trim() && `Move-in: ${r.move_date.trim()}`,
    r?.length_of_stay?.trim() && `Stay: ${r.length_of_stay.trim()}`,
    r?.budget_range?.trim() && `Budget: ${r.budget_range.trim()}`,
  ].filter(Boolean);
  return [
    `Hi${input.companyName ? ` ${input.companyName}` : ""}! We have a renter interested in your listing:`,
    input.listing.title,
    apartmentSlugUrl(input.listing),
    "",
    ...(facts.length ? [facts.join(" · "), ""] : []),
    "Is it still available? Could we arrange a viewing (in person or video)?",
    "",
    "Thanks! Benji, Da Nang Expat Rentals",
  ].join("\n");
}
