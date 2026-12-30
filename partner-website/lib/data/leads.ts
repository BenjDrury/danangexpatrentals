import { getServiceRoleClient } from "@/lib/supabase/server";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";
import { getUsdVndRate } from "@/lib/fx";
import { scrubContact } from "@/lib/scrub-contact";
import { assessLeadFit, bestFittingListing, parseMoveDate, parseStayMonths, type LeadFit } from "@/lib/lead-fit";
import { type MatchingHome } from "@/lib/first-message";
import { validityPublicCutoffIso } from "@/lib/listing-validity";
import { homeRange, readBudget } from "@/lib/open-request";
import { isCloseToRequest, priceDistance, type HomeFacts, type Wish } from "@/lib/request-match";
import type { OpenRequest } from "types";
import { isStillLooking } from "@/lib/lead-freshness";

/** How to reach a person. */
export type LeadContact = { email: string | null; whatsapp: string | null; zalo: string | null };

/** A home the company may write about first, and whether stay and dates fit too. */
export type CloseHome = MatchingHome & { fit: LeadFit };

/** The contact a company saved as the owner of a listing. */
export type ListingOwner = {
  id: string;
  name: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
};

/**
 * What a realtor may know about a lead: the home, area, budget and dates. They answer in the chat. Contact details
 * only when the admin approved an introduction, or when someone asked about one of their own listings and cannot be
 * reached in the chat, because they left no email address.
 */
export type PartnerLead = {
  id: string;
  /** Same value for every request from one person. */
  personId: string;
  /** Null when the company can only write to them in the chat. See above. */
  contact: LeadContact | null;
  /** Owners the company linked to the listing asked about. */
  owners: ListingOwner[];
  /** We no longer work on this request. Only "own" leads are still listed then, without contact details. */
  closed: boolean;
  createdAt: string;
  /** "own": asked about one of this company's listings. "similar": wants an area the company lists in. */
  kind: "own" | "similar";
  areaId: string | null;
  areaName: string | null;
  /** Free text from the renter, stripped of anything that looks like a contact detail. */
  wanted: string | null;
  budget: string | null;
  moveDate: string | null;
  stay: string | null;
  /** The company's listing the renter asked about. */
  apartment: { id: string; title: string } | null;
  /** The company's live listing in the same area that fits the request best. */
  matchingListing: { id: string; title: string } | null;
  /** How the request fits the listing it asked about (own) or matchingListing (similar). */
  fit: LeadFit;
  reply: { message: string; createdAt: string } | null;
  /** When the company asked to be introduced to this person ("similar" only). */
  introRequestedAt: string | null;
  /** When the admin approved that introduction ("similar" only). */
  introApprovedAt: string | null;
  /** They left an email address and the company uses Partner Studio, so a chat reaches them. The address is not passed on. */
  canChat: boolean;
  /** The company already has a chat with them that holds messages. */
  inChat: boolean;
  /** "similar" only: the other homes they asked about, rounded like on the public page. Never which homes. */
  asked: OpenRequest["homes"];
  /** "similar" only: the company's live homes close to all this person asked for. It can only write first about these. */
  closeHomes: CloseHome[];
};

export const OPEN_STATUSES = ["open", "waiting_realtor"];

/** Kept here too for existing imports. */
export { scrubContact };

/**
 * Some notes for stay and move-in run on and name the person or their children. Until the company may see who it is,
 * a long note is cut down to the date or number of months in it.
 */
function factOnly(text: string | null, all: boolean, read: (text: string) => string | null): string | null {
  const clean = scrubContact(text, 80);
  return all || !text || text.trim().length <= 30 ? clean : read(text);
}

function stayText(text: string): string | null {
  const months = parseStayMonths(text);
  return months ? `${Math.round(months * 2) / 2} ${months === 1 ? "month" : "months"}` : null;
}

/** Many renters type their area instead of picking one. Words that point to an area. */
const AREA_WORDS: Record<string, string[]> = {
  "DN-A": ["an thuong", "my khe", "my an", "ngu hanh son"],
  "DN-B": ["son tra", "phuoc my", "man thai"],
  "DN-C": ["hai chau", "han market", "han river", "dragon bridge"],
  "HA-A": ["hoi an old town", "old town"],
  "HA-B": ["an bang", "cam an"],
};

export function areaFromText(text: string | null | undefined): string | null {
  const t = (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d");
  if (!t) return null;
  for (const [id, words] of Object.entries(AREA_WORDS)) {
    if (words.some((w) => t.includes(w))) return id;
  }
  return null;
}

type CompanyListing = {
  id: string;
  title: string;
  area_id: string | null;
  status: string | null;
  price: number | null;
  price_usd: number | null;
  min_lease_months: number | null;
  available_from: string | null;
  bedrooms: number | null;
  public_slug: string | null;
  last_validity_check: string | null;
};

const homeFacts = (h: { area_id: string | null; price_usd: number | null; price: number | null; bedrooms: number | null }): HomeFacts => ({
  areaId: h.area_id,
  // Unknown prices are stored as 0.
  priceUsd: Number(h.price_usd ?? h.price) || null,
  bedrooms: h.bedrooms ?? null,
});

export type LeadRow = {
  id: string;
  created_at: string;
  area_id: string | null;
  preferred_area: string | null;
  budget_range: string | null;
  move_date: string | null;
  length_of_stay: string | null;
  apartment_id: string | null;
  customer_id: string | null;
  email: string | null;
  whatsapp: string | null;
  zalo: string | null;
};

export const LEAD_COLUMNS =
  "id, created_at, area_id, preferred_area, budget_range, move_date, length_of_stay, apartment_id, customer_id, email, whatsapp, zalo";

type Intro = { leadId: string; customerId: string | null; requestedAt: string; approvedAt: string | null };

/** The introductions this company asked for, by person (see PartnerLead.personId). */
async function getIntros(
  service: NonNullable<ReturnType<typeof getServiceRoleClient>>,
  companyId: string,
): Promise<Map<string, Intro>> {
  const { data } = await service
    .from("renter_intro_requests")
    .select("lead_id, created_at, approved_at, leads ( customer_id )")
    .eq("estate_company_id", companyId);
  const intros = new Map<string, Intro>();
  for (const r of data ?? []) {
    // Through the lead, not person_id: when two customers turn out to be one person, the lead moves along.
    const lead = [r.leads].flat()[0] as { customer_id: string | null } | undefined;
    const intro: Intro = {
      leadId: r.lead_id as string,
      customerId: lead?.customer_id ?? null,
      requestedAt: r.created_at as string,
      approvedAt: (r.approved_at as string | null) ?? null,
    };
    const personId = intro.customerId ?? intro.leadId;
    if (!intros.get(personId)?.approvedAt) intros.set(personId, intro);
  }
  return intros;
}

/** When each person last wrote: to a realtor in the chat, to us in a chat we logged, or by email. By personId. */
export async function getLastWrote(
  service: NonNullable<ReturnType<typeof getServiceRoleClient>>,
  leads: LeadRow[],
): Promise<Map<string, string>> {
  const last = new Map<string, string>();
  if (!leads.length) return last;
  const byLead = new Map(leads.map((l) => [l.id, l.customer_id ?? l.id]));
  const byEmail = new Map(leads.flatMap((l) => (l.email ? [[l.email.trim().toLowerCase(), l.customer_id ?? l.id]] : [])));
  const [{ data: chats }, { data: emails }, { data: realtorChats }] = await Promise.all([
    service
      .from("lead_communications")
      .select("lead_id, created_at")
      .eq("direction", "inbound")
      .eq("counterparty", "lead")
      .in("lead_id", [...byLead.keys()]),
    service
      .from("mailbox_messages")
      .select("from_email, sent_at")
      .eq("direction", "inbound")
      .in("from_email", [...byEmail.keys()]),
    service.from("chats").select("renter_email, renter_last_wrote_at").not("renter_last_wrote_at", "is", null).in("renter_email", [...byEmail.keys()]),
  ]);
  const note = (person: string | undefined, at: string | null) => {
    if (!person || !at) return;
    const before = last.get(person);
    if (!before || Date.parse(at) > Date.parse(before)) last.set(person, at);
  };
  for (const c of chats ?? []) note(byLead.get(c.lead_id as string), c.created_at as string);
  for (const m of emails ?? []) note(byEmail.get((m.from_email as string).toLowerCase()), m.sent_at as string);
  for (const c of realtorChats ?? []) note(byEmail.get(c.renter_email as string), c.renter_last_wrote_at as string);
  return last;
}

/** Recent leads about this company's listings, and open ones in its areas, newest first. Empty when the server is not configured. */
export async function getLeadsForCompany(companyId: string): Promise<PartnerLead[]> {
  const service = getServiceRoleClient();
  if (!service) return [];

  const [{ data: mine }, { data: areaRows }, usdVndRate, { data: company }] = await Promise.all([
    service
      .from("apartments")
      .select("id, title, area_id, status, price, price_usd, min_lease_months, available_from, bedrooms, public_slug, last_validity_check")
      .eq("estate_company_id", companyId),
    service.from("areas").select("id, name"),
    getUsdVndRate(),
    service.from("estate_companies").select("claimed_at").eq("id", companyId).maybeSingle(),
  ]);
  const listings = (mine ?? []) as CompanyListing[];
  if (!listings.length) return [];
  const ownIds = new Set(listings.map((l) => l.id));
  const liveAreas = new Map<string, CompanyListing[]>();
  for (const l of listings) {
    if ((l.status ?? "available") === "available" && l.area_id) {
      liveAreas.set(l.area_id, [...(liveAreas.get(l.area_id) ?? []), l]);
    }
  }
  const areaName = new Map((areaRows ?? []).map((a) => [a.id as string, a.name as string]));

  const since = new Date(Date.now() - 120 * 24 * 3600 * 1000).toISOString();
  const [{ data: leadRows }, intros] = await Promise.all([
    service.from("leads").select(LEAD_COLUMNS).gte("created_at", since).order("created_at", { ascending: false }).limit(500),
    getIntros(service, companyId),
  ]);
  let leads = (leadRows ?? []) as LeadRow[];

  // Someone we introduced stays listed, however old their request is.
  const introduced = [...intros.values()].filter((i) => i.approvedAt);
  if (introduced.length) {
    const introducedCustomers = introduced.flatMap((i) => (i.customerId ? [i.customerId] : []));
    const [byCustomer, byId] = await Promise.all([
      service.from("leads").select(LEAD_COLUMNS).in("customer_id", introducedCustomers),
      service.from("leads").select(LEAD_COLUMNS).in("id", introduced.map((i) => i.leadId)),
    ]);
    const all = new Map([...leads, ...((byCustomer.data ?? []) as LeadRow[]), ...((byId.data ?? []) as LeadRow[])].map((l) => [l.id, l]));
    leads = [...all.values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  // A lead about someone else's listing counts for the area that listing is in.
  const otherIds = [...new Set(leads.map((l) => l.apartment_id).filter((id): id is string => !!id && !ownIds.has(id)))];
  const otherHomes = new Map<string, HomeFacts>();
  if (otherIds.length) {
    const { data } = await service.from("apartments").select("id, area_id, price, price_usd, bedrooms").in("id", otherIds);
    for (const a of data ?? []) otherHomes.set(a.id as string, homeFacts(a as Parameters<typeof homeFacts>[0]));
  }

  const customerIds = [...new Set(leads.map((l) => l.customer_id).filter((id): id is string => !!id))];
  const status = new Map<string, string>();
  if (customerIds.length) {
    const { data } = await service.from("customers").select("id, status").in("id", customerIds);
    for (const c of data ?? []) status.set(c.id as string, c.status as string);
  }

  // People who only show up because of their area leave the list once they go quiet.
  const lastWrote = await getLastWrote(service, leads);
  const requests = new Map<string, { createdAt: string; moveDate: string | null }[]>();
  for (const l of leads) {
    const person = l.customer_id ?? l.id;
    requests.set(person, [...(requests.get(person) ?? []), { createdAt: l.created_at, moveDate: l.move_date }]);
  }

  // The same conditions as chat_open in the database.
  const chatReaches = (l: LeadRow) =>
    !!company?.claimed_at && /^[^@]+@[^@]+$/.test(l.email?.trim() ?? "") && !isWhatsAppLoginEmail(l.email!);
  const { data: chatRows } = await service.from("chats").select("renter_email").eq("estate_company_id", companyId).not("last_message_at", "is", null);
  const chatEmails = new Set((chatRows ?? []).map((c) => c.renter_email as string));
  // Whoever left an email with one request about this company's homes is reached in the chat for all of them.
  const inChat = new Set(
    leads.filter((l) => !!l.apartment_id && ownIds.has(l.apartment_id) && chatReaches(l)).map((l) => l.customer_id ?? l.id),
  );

  const areaOf = (l: LeadRow) => l.area_id ?? (l.apartment_id ? otherHomes.get(l.apartment_id)?.areaId ?? null : null) ?? areaFromText(l.preferred_area);
  const cutoff = Date.parse(validityPublicCutoffIso());
  const live = listings.filter((l) => l.status === "available" && Date.parse(l.last_validity_check ?? "") >= cutoff);
  // Everything a person asked for counts together, so their requests share one answer.
  const wishes = new Map<string, Pick<PartnerLead, "asked" | "closeHomes">>();
  const wishOf = (personId: string): Pick<PartnerLead, "asked" | "closeHomes"> => {
    const known = wishes.get(personId);
    if (known) return known;
    const theirs = leads.filter((l) => (l.customer_id ?? l.id) === personId && !(l.apartment_id && ownIds.has(l.apartment_id)));
    const homes = theirs.flatMap((l) => (l.apartment_id ? otherHomes.get(l.apartment_id) ?? [] : []));
    const budgets = theirs.map((l) => readBudget(l.budget_range, usdVndRate));
    const wish: Wish = {
      areaIds: [...new Set(theirs.flatMap((l) => areaOf(l) ?? []))],
      budgetMaxUsd: budgets.find((b) => b.max != null)?.max ?? null,
      homes,
    };
    const newest = theirs[0];
    const answer = {
      asked: homeRange(homes),
      closeHomes: live
        .filter((h) => isCloseToRequest(homeFacts(h), wish))
        .sort((a, b) => priceDistance(homeFacts(a), wish) - priceDistance(homeFacts(b), wish))
        .slice(0, 30)
        .map((h) => ({
          id: h.id,
          title: h.title,
          slug: h.public_slug,
          priceUsd: homeFacts(h).priceUsd,
          bedrooms: h.bedrooms ?? null,
          // Price is settled above. This is about the shortest stay and the day it is free.
          fit: assessLeadFit({ budget: null, stay: newest?.length_of_stay ?? null, moveDate: newest?.move_date ?? null }, h, { usdVndRate }),
        })),
    };
    wishes.set(personId, answer);
    return answer;
  };

  const out: PartnerLead[] = [];
  for (const l of leads) {
    const st = l.customer_id ? status.get(l.customer_id) : "open";
    const own = !!l.apartment_id && ownIds.has(l.apartment_id);
    const closed = !OPEN_STATUSES.includes(st ?? "open");
    const personId = l.customer_id ?? l.id;
    const intro = own ? undefined : intros.get(personId);
    const approved = !!intro?.approvedAt;
    // Once a request is closed, nobody may contact that person about it any more, introduced or not.
    const showContact = !closed && (own ? !inChat.has(personId) || !!intros.get(personId)?.approvedAt : approved);
    if (closed && !own) continue;
    if (!own && !approved && !isStillLooking(requests.get(personId) ?? [], lastWrote.get(personId) ?? null)) continue;
    const area = areaOf(l);
    const ownListing = own ? listings.find((x) => x.id === l.apartment_id)! : null;
    const effectiveArea = area ?? ownListing?.area_id ?? null;
    if (!own && !approved && !(effectiveArea && liveAreas.has(effectiveArea))) continue;
    const request = { budget: l.budget_range, stay: l.length_of_stay, moveDate: l.move_date };
    const best = effectiveArea
      ? bestFittingListing(request, liveAreas.get(effectiveArea) ?? [], { usdVndRate })
      : null;
    const fit = ownListing
      ? assessLeadFit(request, ownListing, { usdVndRate })
      : best?.fit ?? { level: "unclear" as const, reasons: [] };
    out.push({
      id: l.id,
      personId,
      contact: showContact ? { email: l.email, whatsapp: l.whatsapp, zalo: l.zalo } : null,
      owners: [],
      closed,
      createdAt: l.created_at,
      kind: own ? "own" : "similar",
      areaId: effectiveArea,
      areaName: effectiveArea ? areaName.get(effectiveArea) ?? null : null,
      // With a listing, this is only that listing's area again, not something they typed.
      wanted: l.apartment_id ? null : scrubContact(l.preferred_area),
      budget: scrubContact(l.budget_range, 80),
      moveDate: factOnly(l.move_date, showContact, (x) => parseMoveDate(x)),
      stay: factOnly(l.length_of_stay, showContact, stayText),
      apartment: ownListing ? { id: ownListing.id, title: ownListing.title } : null,
      matchingListing: best ? { id: best.listing.id, title: best.listing.title } : null,
      fit,
      reply: null,
      introRequestedAt: intro?.requestedAt ?? null,
      introApprovedAt: intro?.approvedAt ?? null,
      canChat: chatReaches(l),
      inChat: chatEmails.has(l.email?.trim().toLowerCase() ?? ""),
      ...(own ? { asked: null, closeHomes: [] } : wishOf(personId)),
    });
  }

  const ownLeadIds = out.filter((l) => l.kind === "own").map((l) => l.id);
  if (ownLeadIds.length) {
    const { data } = await service
      .from("lead_viewing_replies")
      .select("lead_id, message, created_at")
      .eq("estate_company_id", companyId)
      .in("lead_id", ownLeadIds)
      .order("created_at", { ascending: false });
    for (const r of data ?? []) {
      const lead = out.find((x) => x.id === r.lead_id);
      if (lead && !lead.reply) lead.reply = { message: r.message as string, createdAt: r.created_at as string };
    }

    const askedAbout = [...new Set(out.flatMap((l) => (l.apartment ? [l.apartment.id] : [])))];
    const { data: ownerRows } = await service
      .from("partner_deals")
      .select("apartment_id, partner_contacts!inner ( id, name, phone, whatsapp, email )")
      .eq("estate_company_id", companyId)
      // The link could name any contact; only this company's own may be shown.
      .eq("partner_contacts.estate_company_id", companyId)
      .eq("role", "owner")
      .in("apartment_id", askedAbout);
    for (const row of ownerRows ?? []) {
      const owners = [row.partner_contacts].flat().filter(Boolean) as ListingOwner[];
      for (const lead of out) if (lead.apartment?.id === row.apartment_id) lead.owners.push(...owners);
    }
  }

  // Someone who asked about one of their homes is already listed there.
  const known = new Set(out.filter((l) => l.kind === "own").map((l) => l.personId));
  const shown = out.filter((l) => l.kind === "own" || !known.has(l.personId));

  // Their own listing first, then the rest by date.
  return shown.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "own" ? -1 : 1));
}

/* ---------------- email alert preferences ---------------- */

export type AlertPrefs = {
  email: string | null;
  notifyOwn: boolean;
  notifySimilar: boolean;
  /** Hide (and do not email) requests that clearly do not fit any of their listings. */
  onlyFitting: boolean;
};

export async function getAlertPrefs(userId: string): Promise<AlertPrefs> {
  const service = getServiceRoleClient();
  const { data } = service
    ? await service
        .from("partner_lead_alerts")
        .select("email, notify_own, notify_similar, only_fitting")
        .eq("user_id", userId)
        .maybeSingle()
    : { data: null };
  return {
    email: (data?.email as string | null) ?? null,
    notifyOwn: data?.notify_own ?? true,
    notifySimilar: data?.notify_similar ?? true,
    onlyFitting: data?.only_fitting ?? false,
  };
}

export async function saveAlertPrefs(
  userId: string,
  prefs: { email: string | null; notifyOwn: boolean; notifySimilar: boolean; onlyFitting: boolean; locale: string },
): Promise<{ error?: string }> {
  const service = getServiceRoleClient();
  if (!service) return { error: "Alerts are not available right now." };
  const { error } = await service.from("partner_lead_alerts").upsert({
    user_id: userId,
    email: prefs.email,
    locale: prefs.locale === "vi" ? "vi" : "en",
    notify_own: prefs.notifyOwn,
    notify_similar: prefs.notifySimilar,
    only_fitting: prefs.onlyFitting,
    updated_at: new Date().toISOString(),
  });
  return error ? { error: "Could not save. Try again." } : {};
}

/**
 * Where alerts go: the address they chose, else their contact email, else a real login email,
 * else the company email. Pass companyEmail only for someone who has signed in: before that it may be one we
 * found online ourselves.
 */
export function pickAlertEmail(input: {
  chosen: string | null;
  contactEmail: string | null | undefined;
  loginEmail: string | null | undefined;
  companyEmail?: string | null;
}): string | null {
  const candidates = [input.chosen, input.contactEmail, input.loginEmail, input.companyEmail];
  for (const c of candidates) {
    const email = c?.trim().toLowerCase();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !isWhatsAppLoginEmail(email)) return email;
  }
  return null;
}

export async function getCompanyEmail(companyId: string): Promise<string | null> {
  const service = getServiceRoleClient();
  if (!service) return null;
  const { data } = await service.from("estate_companies").select("contact_email").eq("id", companyId).maybeSingle();
  return (data?.contact_email as string | null | undefined) ?? null;
}
