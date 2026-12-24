import "server-only";
import { listingPriceLabel } from "types";
import { apartmentPath, humanizeAreaLabel } from "@/lib/area-utils";
import { validityPublicCutoffIso } from "@/lib/listing-validity";
import { createRenterClient } from "@/lib/renter/session";

/**
 * received  saved, nothing logged yet
 * asked     we messaged the agent about this home
 * replied   we wrote to the renter ourselves (the automatic confirmation does not count)
 * closed    we stopped working on it: signed elsewhere, or no activity for a month
 */
export type RequestStatus = "received" | "asked" | "replied" | "closed";

export type RenterRequest = {
  id: string;
  createdAt: string;
  status: RequestStatus;
  /** What they asked for, for a request that is not about one home. */
  wishes: string[];
  isListing: boolean;
  /** null when the home was removed. */
  home: { title: string; image: string | null; price: string; area: string | null; live: boolean; href: string | null } | null;
};

type Row = {
  id: string;
  created_at: string;
  budget_range: string | null;
  move_date: string | null;
  length_of_stay: string | null;
  area_name: string | null;
  asked_agent: boolean;
  replied: boolean;
  closed: boolean;
  apartment_id: string | null;
  title: string | null;
  public_slug: string | null;
  main_image: string | null;
  price: number | null;
  price_display: string | null;
  price_amount: number | null;
  price_currency: "USD" | "VND" | null;
  price_usd: number | null;
  price_vnd: number | null;
  is_live: boolean;
};

/** The signed-in renter's requests, newest first. The database picks them by their confirmed email. */
export async function getMyRequests(): Promise<RenterRequest[] | null> {
  const supabase = await createRenterClient();
  const { data, error } = await supabase.rpc("my_renter_requests", { p_cutoff: validityPublicCutoffIso() });
  if (error) {
    console.error("my_renter_requests:", error.message);
    return null;
  }
  return (data as Row[]).map((r) => {
    const area = r.area_name ? humanizeAreaLabel(r.area_name) : null;
    return {
      id: r.id,
      createdAt: r.created_at,
      status: r.closed ? "closed" : r.replied ? "replied" : r.asked_agent ? "asked" : "received",
      wishes: [area, r.budget_range, r.move_date, r.length_of_stay].filter((v): v is string => !!v?.trim()),
      isListing: !!r.apartment_id,
      home:
        r.apartment_id && r.title
          ? {
              title: r.title.replace(/\*+/g, "").replace(/\s+/g, " ").trim(),
              image: r.main_image || null,
              price: listingPriceLabel({
                price: r.price ?? 0,
                price_display: r.price_display ?? "",
                price_amount: r.price_amount,
                price_currency: r.price_currency,
                price_usd: r.price_usd,
                price_vnd: r.price_vnd,
              }),
              area,
              live: r.is_live,
              // The public page of a home that is no longer listed is gone, so there is nothing to link to.
              href: r.is_live ? apartmentPath({ id: r.apartment_id, title: r.title, public_slug: r.public_slug }) : null,
            }
          : null,
    };
  });
}
