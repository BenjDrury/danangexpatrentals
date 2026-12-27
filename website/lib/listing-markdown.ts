import type { Apartment, Area } from "types";
import { agencyFeeLabel, formatMonthsOfRent, listingPriceLabel, propertyTypeLabel, utilitiesIncludedLabel } from "types";
import { AREA_ABOUT } from "@/app/lib/area-about";
import { USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { browseLink, describeBrowse, searchPlace, type BrowseQuery } from "@/lib/apartment-search-params";
import { formatTenantProfile, intensityLabel, parseIntensity } from "@/lib/area-display";
import { apartmentPath, areaDisplayName, areaPath, getWhoTags, isEmpty, normalizeYesNo, parseTransportModes } from "@/lib/area-utils";
import { beachWalkMinutes } from "@/lib/beach";
import type { OtherOffer, PublicRealtor } from "@/lib/data";
import { factsDate, factsSentence, type HomeFacts, type Text } from "@/lib/home-facts";
import { absoluteUrl } from "@/lib/seo";

/**
 * Markdown twins of a listing, an area page and an /apartments search, for AI assistants.
 * They say what the web page says, and nothing the web page leaves out.
 */
const link = (label: string, path: string) => `[${label.replace(/[[\]]/g, "")}](${absoluteUrl(path)})`;
const list = (items: (string | false | null | undefined)[]) => items.filter(Boolean).map((i) => `- ${i}`).join("\n");
const join = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join("\n\n") + "\n";
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const bedrooms = (n: number) => (n === 0 ? "studio" : `${n} bedroom${n === 1 ? "" : "s"}`);
const footer = (path: string) =>
  `---\nSource: ${absoluteUrl(path)}\nAsk about a home for a renter: ${absoluteUrl("/for-ai")}\nUsage policy: ${USAGE_POLICY_SHORT}`;

/** Caches keep these as long as the web page, so a home that is taken off goes from both. */
export const markdownHeaders = (path: string, seconds: number) => ({
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": `public, s-maxage=${seconds}, stale-while-revalidate=${seconds}`,
  Vary: "Accept",
  // Search engines should list the web page, not this copy.
  Link: `<${absoluteUrl(path)}>; rel="canonical"`,
});

export function markdownNotFound(what: string): Response {
  return new Response(`# ${what}\n\nBrowse the homes for rent now: ${absoluteUrl("/apartments")}\n`, {
    status: 404,
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  });
}

function homeLine(a: Apartment, areaName?: string): string {
  const facts = [
    listingPriceLabel(a),
    a.property_type ? propertyTypeLabel(a.property_type) : null,
    bedrooms(a.bedrooms),
    a.bathrooms != null && `${a.bathrooms} bath`,
    a.size_sqm != null && `${a.size_sqm} m²`,
    a.beach_walk_min ? `about ${a.beach_walk_min} min walk to the beach` : null,
    a.min_lease_months ? `minimum ${formatMonthsOfRent(a.min_lease_months)}` : null,
    areaName,
  ];
  return `${link(a.title, apartmentPath(a))}: ${facts.filter(Boolean).join(", ")}`;
}

const sentences = (facts: Text[]) => facts.map((s) => s.en).join(" ");

export function listingToMarkdown(a: Apartment, area: Area | null, realtor: PublicRealtor | null, offers: OtherOffer[]): string {
  const areaName = area ? areaDisplayName(area) : "Da Nang";
  const confirmed = a.last_validity_check ?? a.updated_at;
  const unitType = (["studio", "1br", "2br", "3br"] as const)[Math.min(3, Math.max(0, a.bedrooms))];
  const beachWalk = beachWalkMinutes(a);
  const similar = { areaId: a.area_id, unitType };
  return join([
    `# ${a.title}`,
    list([
      `Rent: ${listingPriceLabel(a)}`,
      `Area: ${area ? link(areaName, areaPath(area)) : areaName}`,
      confirmed && `Last confirmed: ${factsDate(confirmed, "en")}`,
      a.property_type && `Type: ${propertyTypeLabel(a.property_type)}`,
      `Bedrooms: ${a.bedrooms === 0 ? "0 (studio)" : a.bedrooms}`,
      a.bathrooms != null && `Bathrooms: ${a.bathrooms}`,
      a.size_sqm != null && `Size: ${a.size_sqm} m²`,
      beachWalk != null && `Beach: about ${beachWalk} min walk, measured from the ${a.location_precision}`,
      a.available_from && `Available from: ${factsDate(a.available_from, "en")}`,
      a.min_lease_months != null && `Minimum lease: ${formatMonthsOfRent(a.min_lease_months)}`,
      `Deposit: ${a.deposit_months != null ? `${formatMonthsOfRent(a.deposit_months)} of rent` : "Ask the agent"}`,
      `Agency fee: ${a.agency_fee_months == null ? "Ask the agent" : `${agencyFeeLabel(a.agency_fee_months)}${a.agency_fee_months === 0 ? "" : " of rent"}`}`,
      a.utilities_included && `Utilities: ${utilitiesIncludedLabel(a.utilities_included)}`,
      a.features.length > 0 && `Features: ${a.features.join(", ")}`,
      realtor && `Listed by: ${realtor.name}${realtor.verified ? " (partner account)" : ""}`,
      `Listing id: ${a.id}`,
    ]),
    a.description && `## About this home\n\n${a.description}`,
    offers.length > 0 &&
      `## Also listed by other agents\n\n${list(offers.map((o) => `${link(o.agent ?? "Another agent", apartmentPath(o.apartment))}: ${listingPriceLabel(o.apartment)}`))}\n\nMatched by street, bedrooms, rent, and size or description. It is most likely the same home.`,
    "Free for renters. You get an email straight away when you ask about the home. Photos are on the web page.",
    list([
      link(describeBrowse(similar).en, browseLink(similar, area ? [area] : [])),
      area && link(`${areaName}: rents and area guide`, areaPath(area)),
    ]),
    footer(apartmentPath(a)),
  ]);
}

export function areaToMarkdown(area: Area, facts: HomeFacts, homes: Apartment[], updated: string | undefined): string {
  const place = searchPlace(area.id).en;
  const areaName = areaDisplayName(area);
  const community = parseIntensity(area.expat_community_presence);
  const weather = parseIntensity(area.flood_typhoon_risk);
  const profile = formatTenantProfile(area.tenant_profile_tag);
  const near = (
    [
      ["beach", area.within5km_beach],
      ["hospital", area.within5km_hospital],
      ["international school", area.within5km_international_school],
      ["supermarket", area.within5km_supermarket],
      ["coworking", area.within5km_coworking],
    ] as const
  ).filter(([, v]) => normalizeYesNo(v as string | null));
  const transport = parseTransportModes(area.transport_primary_modes);
  const note = (v: string | null | undefined) => (isEmpty(v) || parseIntensity(v) ? null : v);
  const overview = list([
    [...getWhoTags(area.who), profile].filter(Boolean).length > 0 &&
      `Suits: ${[...getWhoTags(area.who), profile].filter(Boolean).join(", ")}`,
    community && `Expat community: ${intensityLabel(community)}`,
    weather && `Weather risk: ${intensityLabel(weather)}`,
    near.length > 0 && `Within 5 km: ${near.map(([n]) => n).join(", ")}`,
    transport.length > 0 && `Getting around: ${transport.join(", ")}`,
    note(area.safety_notes) && `Safety: ${note(area.safety_notes)}`,
    note(area.noise_air_quality_notes) && `Noise and air: ${note(area.noise_air_quality_notes)}`,
    note(area.flood_typhoon_risk) && `Weather: ${note(area.flood_typhoon_risk)}`,
  ]);

  return join([
    `# Apartments for rent in ${place}`,
    updated && `Listings last updated: ${factsDate(updated, "en")}`,
    facts.total > 0 && sentences(factsSentence(facts, { areaId: area.id })),
    facts.rows.length > 0 &&
      `## What homes cost in ${place}\n\n| Size | Typical rent | Half ask between | Homes |\n|---|---|---|---|\n${facts.rows
        .map(
          (r) =>
            `| ${link(r.en, browseLink({ areaId: area.id, unitType: r.unitType }, [area]))} | ${usd(r.mid)} | ${usd(r.low)}–${usd(r.high)} | ${r.homes} |`
        )
        .join("\n")}\n\nMonthly asking rents in US dollars, from the homes listed on this site now. The typical rent is the median.`,
    AREA_ABOUT[area.id] &&
      `## What it’s like to live in ${place}\n\n${AREA_ABOUT[area.id].map((p) => p.en).join("\n\n")}`,
    homes.length > 0 &&
      `## Homes for rent in ${place}\n\n${list(homes.map((h) => homeLine(h)))}\n\n${link(`See all ${facts.total} homes in ${areaName}`, browseLink({ areaId: area.id }, [area]))}`,
    overview && `## Overview\n\n${overview}`,
    footer(areaPath(area)),
  ]);
}

export function browseToMarkdown(o: {
  query: BrowseQuery;
  areas: Area[];
  page: number;
  offset: number;
  homes: Apartment[];
  total: number;
  facts: Text[] | null;
  perPage: number;
}): string {
  const names = new Map(o.areas.map((a) => [a.id, areaDisplayName(a)]));
  const shown = o.offset + o.homes.length;
  return join([
    `# ${describeBrowse(o.query).en}`,
    o.facts && sentences(o.facts),
    o.homes.length > 0
      ? `Homes ${o.offset + 1} to ${shown} of ${o.total.toLocaleString("en-US")}:`
      : "No homes match this search. Try fewer filters.",
    list(o.homes.map((h) => homeLine(h, names.get(h.area_id)))),
    o.homes.length > 0 && shown < o.total && link("Next homes", browseLink(o.query, o.areas, Math.floor(shown / o.perPage) + 1)),
    `Filters go in the address: area (${o.areas.map((a) => areaPath(a).replace("/areas/", "")).join(", ")}), bedrooms (studio, 1, 2, 3 = three or more), type, min_price and max_price (USD a month), has (pets, pool, beach, …), furnished=1, max_lease_months (3 = short-term), page. Example: ${absoluteUrl("/apartments?area=an-thuong-my-an&bedrooms=1&max_price=400")}`,
    footer(browseLink(o.query, o.areas, o.page)),
  ]);
}
