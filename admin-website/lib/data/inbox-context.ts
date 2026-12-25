import { createClient } from "@/lib/supabase/server";
import { apartmentSlugUrl } from "@/lib/apartment-slug";
import { homeStatus, isHomeAnswer, type HomeAnswer, type HomeStatus, type RealtorMessage } from "@/lib/home-answers";
import { leadForwardMessage } from "@/lib/lead-forward";
import { OPEN_CUSTOMER_STATUSES } from "@/lib/pipeline";

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v ? v : null);
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null);

export type ShortlistItem = {
  apartmentId: string;
  title: string;
  url: string;
  priceDisplay: string | null;
  listingStatus: string | null;
  source: "request" | "manual";
  companyId: string | null;
  companyName: string | null;
  /** Ready-to-send message that forwards this renter to the realtor. */
  forwardMessage: string;
  /** Where we stand with the realtor on this home: set by hand, else worked out from the messages. */
  status: HomeStatus;
  /** The outcome set by hand, if any. */
  answer: HomeAnswer | null;
  note: string | null;
};

/** The listings a customer is considering, with the realtor behind each one. */
export async function getCustomerShortlist(customerId: string): Promise<ShortlistItem[]> {
  const supabase = await createClient();
  const [list, latest, first] = await Promise.all([
    supabase
      .from("customer_listings")
      .select("apartment_id, source, created_at, realtor_answer, realtor_answer_note, realtor_answer_at, apartments(id, title, public_slug, price_display, status, estate_company_id, estate_companies(id, name))")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false }),
    supabase
      .from("leads")
      .select("move_date, length_of_stay, budget_range, notes")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("leads").select("created_at").eq("customer_id", customerId).order("created_at").limit(1).maybeSingle(),
  ]);
  const request = (latest.data as Row | null) ?? null;
  const rows = (list.data ?? []) as Row[];

  // Everything said with these realtors since the renter first wrote to us.
  const companyIds = [...new Set(rows.map((r) => str(one(r.apartments as Row | Row[] | null)?.estate_company_id)).filter((v): v is string => !!v))];
  const since = str((first.data as Row | null)?.created_at);
  const talk = new Map<string, RealtorMessage[]>();
  if (companyIds.length && since) {
    const { data } = await supabase
      .from("partner_communications")
      .select("estate_company_id, created_at, direction, body")
      .in("estate_company_id", companyIds)
      .in("direction", ["inbound", "outbound"])
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1000);
    for (const m of ((data ?? []) as Row[]).reverse()) {
      const k = String(m.estate_company_id);
      talk.set(k, [...(talk.get(k) ?? []), { at: String(m.created_at), direction: String(m.direction), body: String(m.body ?? "") }]);
    }
  }

  return rows.flatMap((r) => {
    const a = one(r.apartments as Row | Row[] | null);
    if (!a) return [];
    const co = one(a.estate_companies as Row | Row[] | null);
    const listing = { id: String(a.id), title: String(a.title ?? "Listing"), public_slug: str(a.public_slug) };
    const answer = isHomeAnswer(r.realtor_answer) ? r.realtor_answer : null;
    return [
      {
        apartmentId: listing.id,
        title: listing.title,
        url: apartmentSlugUrl(listing),
        priceDisplay: str(a.price_display),
        listingStatus: str(a.status),
        source: r.source === "request" ? "request" : "manual",
        companyId: str(co?.id),
        companyName: str(co?.name),
        forwardMessage: leadForwardMessage({
          companyName: str(co?.name),
          listing,
          request: request
            ? {
                move_date: str(request.move_date),
                length_of_stay: str(request.length_of_stay),
                budget_range: str(request.budget_range),
              }
            : null,
        }),
        status: homeStatus(
          { id: listing.id, title: listing.title, publicSlug: listing.public_slug },
          talk.get(str(a.estate_company_id) ?? "") ?? [],
          answer ? { answer, at: str(r.realtor_answer_at) ?? String(r.created_at) } : null,
        ),
        answer,
        note: str(r.realtor_answer_note),
      } satisfies ShortlistItem,
    ];
  });
}

export type RealtorListing = {
  apartmentId: string;
  title: string;
  url: string;
  priceDisplay: string | null;
  listingStatus: string | null;
  /** Customers (open or waiting) who have this listing on their shortlist. */
  openCustomerIds: string[];
};

export type RealtorContext = {
  companyId: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  /** The realtor has claimed the company / has a platform account. */
  hasPlatformAccount: boolean;
  /** realtor_status value, "active" when none is set. */
  status: string;
  listings: RealtorListing[];
};

/** A realtor's listings, the ones with the most open renter interest first. */
export async function getRealtorContext(companyId: string): Promise<RealtorContext | null> {
  const supabase = await createClient();
  const [co, apts, profiles, st] = await Promise.all([
    supabase
      .from("estate_companies")
      .select("id, name, contact_phone, contact_whatsapp, contact_email, claimed_at, profile_user_id")
      .eq("id", companyId)
      .maybeSingle(),
    supabase
      .from("apartments")
      .select("id, title, public_slug, price_display, status, created_at")
      .eq("estate_company_id", companyId)
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("estate_company_id", companyId),
    supabase.from("realtor_status").select("status").eq("estate_company_id", companyId).maybeSingle(),
  ]);
  if (!co.data) return null;
  const c = co.data as Row;
  const aptRows = (apts.data ?? []) as Row[];
  const ids = aptRows.map((a) => String(a.id));

  const interest = new Map<string, string[]>();
  if (ids.length) {
    const { data } = await supabase
      .from("customer_listings")
      .select("apartment_id, customer_id, customers!inner(status)")
      .in("apartment_id", ids)
      .in("customers.status", [...OPEN_CUSTOMER_STATUSES]);
    for (const r of (data ?? []) as Row[]) {
      const k = String(r.apartment_id);
      interest.set(k, [...(interest.get(k) ?? []), String(r.customer_id)]);
    }
  }

  const listings = aptRows
    .map((a) => {
      const listing = { id: String(a.id), title: String(a.title ?? "Listing"), public_slug: str(a.public_slug) };
      return {
        apartmentId: listing.id,
        title: listing.title,
        url: apartmentSlugUrl(listing),
        priceDisplay: str(a.price_display),
        listingStatus: str(a.status),
        openCustomerIds: interest.get(listing.id) ?? [],
      };
    })
    // Most open requests first, then live listings before drafts, then newest (already in that order).
    .sort(
      (x, y) =>
        y.openCustomerIds.length - x.openCustomerIds.length ||
        Number(y.listingStatus === "available") - Number(x.listingStatus === "available")
    );

  const raw = str(c.contact_whatsapp) || str(c.contact_phone);
  return {
    companyId,
    name: str(c.name),
    phone: raw ? raw.replace(/\D/g, "") : null,
    email: str(c.contact_email),
    hasPlatformAccount: !!c.claimed_at || !!c.profile_user_id || (profiles.count ?? 0) > 0,
    status: str((st.data as Row | null)?.status) ?? "active",
    listings,
  };
}

/** Lean list for the "add a listing to this customer" picker. */
export async function getListingOptions(): Promise<{ id: string; label: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("apartments")
    .select("id, title, price_display, status, estate_companies(name)")
    .order("created_at", { ascending: false })
    .limit(2000);
  return ((data ?? []) as Row[]).map((a) => {
    const co = one(a.estate_companies as Row | Row[] | null);
    return {
      id: String(a.id),
      label: [String(a.title ?? "Listing"), str(a.price_display), str(co?.name), a.status === "draft" ? "draft" : null]
        .filter(Boolean)
        .join(" · "),
    };
  });
}
