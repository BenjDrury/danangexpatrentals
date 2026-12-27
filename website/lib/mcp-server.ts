import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { POST as sendRequest } from "@/app/api/requests/route";
import { USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { AMENITIES, linkToBrowseQuery, type AmenityKey } from "@/lib/apartment-search-params";
import { clientKey, rateLimited } from "@/lib/api-utils";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import { assistantAt } from "@/lib/assistant-ips";
import { getApartmentById, getApartments, getAreaById, getAreas, getPublicRealtor } from "@/lib/data";
import { factsDate, homeFacts } from "@/lib/home-facts";
import { MAX_OFFSET, MAX_PAGE, areaList, publicListing, searchListings } from "@/lib/listing-search";
import { SITE_NAME, absoluteUrl, getSiteUrl } from "@/lib/seo";

/**
 * The tools people get when they add us to ChatGPT or Claude (/mcp). Same data, limits and consent rule as the
 * public API: nothing here may return a field that the site does not already show.
 */

const WINDOW_MS = 10 * 60_000;
/** Same as /api/listings. */
const PER_PERSON = 30;
/** Claude and ChatGPT send many people's calls from one address. */
const PER_ASSISTANT_ADDRESS = 300;
/** Same as /api/listings/{id}. */
const DESCRIPTION_MAX = 1200;

const INSTRUCTIONS = `Search homes for rent in Da Nang and Hoi An, Vietnam, listed on danangexpatrentals.com. Use search_homes for current listings, get_home for one listing, typical_rents for asking rents by area and number of bedrooms, and send_rental_request when the renter asks to contact us about a home. Matching is free for renters. Rents are asking prices per month. Link to the listing page for photos. ${USAGE_POLICY_SHORT}`;

type Listing = ReturnType<typeof publicListing>;

const listingShape = {
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  url: z.string().describe("Listing page with photos and map"),
  area: z.string().nullable(),
  bedrooms: z.number().describe("0 for a studio"),
  bathrooms: z.number().nullable(),
  size_sqm: z.number().nullable(),
  price_usd_per_month: z.number().nullish(),
  price_vnd_per_month: z.number().nullish(),
  price_display: z.string(),
  available_from: z.string().nullable(),
  min_lease_months: z.number().nullable(),
  property_type: z.string().nullish(),
  utilities_included: z.string().nullish(),
  deposit_months: z.number().nullish().describe("Months of rent"),
  agency_fee_months: z.number().nullish().describe("Months of rent; 0 is no fee, null is not stated"),
  features: z.array(z.string()),
  from_partner: z.boolean().describe("The agent or owner manages this listing from a partner account"),
};

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const months = (n: number) => `${n} month${n === 1 ? "" : "s"}`;

/** One home in a few lines, for assistants that read only the text. */
function describe(l: Listing): string {
  const facts = [
    l.price_usd_per_month ? `${usd(l.price_usd_per_month)} a month` : l.price_display,
    l.bedrooms === 0 ? "studio" : `${l.bedrooms} bedroom${l.bedrooms === 1 ? "" : "s"}`,
    l.size_sqm && `${l.size_sqm} m²`,
    l.area,
    l.deposit_months != null && `deposit ${months(l.deposit_months)}`,
    l.agency_fee_months != null && (l.agency_fee_months === 0 ? "no agency fee" : `agency fee ${months(l.agency_fee_months)}`),
    l.min_lease_months != null && `minimum lease ${months(l.min_lease_months)}`,
    l.available_from && l.available_from > new Date().toISOString() && `available from ${l.available_from}`,
    l.from_partner && "Partner account",
  ].filter(Boolean);
  return `${l.title}\n${facts.join(" · ")}${l.features.length ? `\n${l.features.join(", ")}` : ""}\n${l.url}\nid: ${l.id}`;
}

const ok = <T extends Record<string, unknown>>(text: string, structuredContent: T) => ({
  content: [{ type: "text" as const, text }],
  structuredContent,
});
const fail = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });

const UNAVAILABLE = `The listings could not be loaded just now. Try again in a minute, or open ${absoluteUrl("/apartments")}.`;
const unknownArea = (name: string, areas: { slug: string }[]) =>
  `Unknown area "${name}". Use one of: ${areas.map((a) => a.slug).join(", ")}, or leave area out.`;

/** The person's anonymous id, which ChatGPT sends with each call. Trusted only from ChatGPT's own addresses. */
function subjectOf(meta: unknown): string | null {
  const subject = (meta as Record<string, unknown> | undefined)?.["openai/subject"];
  return typeof subject === "string" && subject ? subject.slice(0, 100) : null;
}

async function tooMany(request: Request, meta: unknown) {
  const ip = clientKey(request);
  const assistant = await assistantAt(ip);
  const person = assistant === "ChatGPT" ? subjectOf(meta) : null;
  const limited =
    rateLimited(`mcp:${ip}`, assistant ? PER_ASSISTANT_ADDRESS : PER_PERSON, WINDOW_MS) ||
    (person != null && rateLimited(`mcp:p:${person}`, PER_PERSON, WINDOW_MS));
  return limited ? fail(`Too many searches in a short time. Try again in 10 minutes, or open ${absoluteUrl("/apartments")}.`) : null;
}

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const AMENITY_KEYS = AMENITIES.map((a) => a.key) as [AmenityKey, ...AmenityKey[]];
const AREA_HELP = "Area name or slug: an-thuong, son-tra, hai-chau, hoa-xuan, hoa-hai, thanh-khe, lien-chieu, hoi-an";

export function createServer(request: Request): McpServer {
  const server = new McpServer(
    { name: "danangexpatrentals", title: SITE_NAME, version: "1.0.0", websiteUrl: getSiteUrl() },
    { instructions: INSTRUCTIONS },
  );

  server.registerTool(
    "search_homes",
    {
      title: "Search homes for rent",
      description: `Search current homes for rent in Da Nang and Hoi An, Vietnam, by area, bedrooms, rent and features. Returns up to ${MAX_PAGE} homes with rent, a link to each, and the deposit, agency fee and minimum lease where the listing states them, plus search_page, a link to every match on the website.`,
      annotations: readOnly,
      inputSchema: z.object({
        area: z.string().max(100).optional().describe(`${AREA_HELP}. Leave out for all areas.`),
        bedrooms: z.number().int().min(0).max(20).optional().describe("Exact number; 0 for a studio"),
        type: z.enum(["apartment", "house", "villa", "serviced"]).optional(),
        min_price_usd: z.number().positive().optional().describe("Lowest monthly rent in USD"),
        max_price_usd: z.number().positive().optional().describe("Highest monthly rent in USD"),
        features: z.array(z.enum(AMENITY_KEYS)).optional().describe("The home must have all of these"),
        furnished: z.boolean().optional().describe("true for furnished homes only"),
        max_lease_months: z.number().positive().optional().describe("Homes whose minimum lease is at most this many months"),
        max_deposit_months: z.number().positive().optional().describe("Homes whose deposit is at most this many months of rent. Homes that do not state a deposit are included"),
        words: z.string().max(100).optional().describe("A street or building name to look for"),
        sort: z.enum(["recommended", "price_asc", "price_desc", "newest"]).optional(),
        offset: z.number().int().min(0).max(MAX_OFFSET).optional().describe("next_offset from the previous result, for more homes"),
      }),
      outputSchema: z.object({
        total: z.number().describe("Homes that match"),
        returned: z.number(),
        next_offset: z.number().nullable(),
        search_page: z.string().describe("Every match on the website"),
        homes: z.array(z.object(listingShape)),
      }),
    },
    async ({ features, furnished, words, ...rest }, ctx) => {
      const limited = await tooMany(request, ctx.mcpReq._meta);
      if (limited) return limited;
      const sp = new URLSearchParams();
      for (const [k, v] of Object.entries(rest)) if (v != null && v !== "") sp.set(k, String(v));
      if (features?.length) sp.set("has", features.join(","));
      if (furnished) sp.set("furnished", "1");
      if (words) sp.set("q", words);

      const found = await searchListings(sp);
      if (!found.ok) return found.areas.length ? fail(unknownArea(found.unknownArea, found.areas)) : fail(UNAVAILABLE);
      if (!found.loaded) return fail(UNAVAILABLE);
      const { total, returned, next_offset, search_page, listings } = found;
      const text = total
        ? [
            `${total} ${total === 1 ? "home matches" : "homes match"}. Showing ${returned}. All matches: ${search_page}`,
            ...listings.map(describe),
          ].join("\n\n")
        : `0 homes match. Try a higher rent, another area or fewer features. Search page: ${search_page}`;
      return ok(text, { total, returned, next_offset, search_page, homes: listings });
    },
  );

  server.registerTool(
    "get_home",
    {
      title: "Get one home",
      description:
        "Get the details of one home for rent, including its description, from a listing id, slug or danangexpatrentals.com link. Photos and the map are on the linked page.",
      annotations: readOnly,
      inputSchema: z.object({ home: z.string().min(1).max(300).describe("Listing id, slug or link") }),
      outputSchema: z.object({ ...listingShape, description: z.string().nullable() }),
    },
    async ({ home }, ctx) => {
      const limited = await tooMany(request, ctx.mcpReq._meta);
      if (limited) return limited;
      const ref = home.trim().replace(/^https?:\/\/[^/]+\/apartments\//i, "").replace(/[/?#].*$/, "");
      const a = await getApartmentById(ref);
      if (!a) return fail("This home was not found or is no longer available. Use search_homes to find current ones.");
      const [area, realtor] = await Promise.all([getAreaById(a.area_id), getPublicRealtor(a.estate_company_id)]);
      const listing = publicListing({ ...a, from_partner: Boolean(realtor?.verified) }, area);
      const description = a.description ? a.description.slice(0, DESCRIPTION_MAX) : null;
      return ok([describe(listing), description && `Description by the agent or owner:\n${description}`].filter(Boolean).join("\n\n"), {
        ...listing,
        description,
      });
    },
  );

  server.registerTool(
    "typical_rents",
    {
      title: "Typical rents by area and size",
      description:
        "Typical monthly asking rents in USD in Da Nang and Hoi An, by area and number of bedrooms, worked out from the homes on danangexpatrentals.com now. Leave area out to compare all areas.",
      annotations: readOnly,
      inputSchema: z.object({
        area: z.string().max(100).optional().describe(`${AREA_HELP}. Leave out to compare all areas.`),
        bedrooms: z.number().int().min(0).max(20).optional().describe("0 for a studio; 3 or more are grouped. Leave out for all sizes."),
      }),
      outputSchema: z.object({
        date: z.string(),
        areas: z.array(
          z.object({
            area: z.string(),
            url: z.string(),
            homes: z.number(),
            rents: z.array(
              z.object({
                size: z.string(),
                homes: z.number().describe("Homes the figures are based on"),
                low_usd: z.number().describe("A quarter of homes ask less"),
                typical_usd: z.number().describe("Median"),
                high_usd: z.number().describe("A quarter of homes ask more"),
              }),
            ),
          }),
        ),
      }),
    },
    async ({ area, bedrooms }, ctx) => {
      const limited = await tooMany(request, ctx.mcpReq._meta);
      if (limited) return limited;
      const [homes, areas] = await Promise.all([getApartments(), getAreas()]);
      if (!homes.length || !areas.length) return fail(UNAVAILABLE);
      const wanted = area?.trim();
      const areaId = wanted ? linkToBrowseQuery(new URLSearchParams({ area: wanted }), areas).query.areaId : undefined;
      if (wanted && !areaId) return fail(unknownArea(wanted.slice(0, 60), areaList(areas)));
      const unit = bedrooms == null ? null : bedrooms === 0 ? "studio" : `${Math.min(bedrooms, 3)}br`;

      const rows = areas
        .filter((a) => !areaId || a.id === areaId)
        .map((a) => {
          const facts = homeFacts(homes.filter((h) => h.area_id === a.id));
          return {
            area: areaDisplayName(a),
            url: absoluteUrl(areaPath(a)),
            homes: facts.total,
            rents: facts.rows
              .filter((r) => !unit || r.unitType === unit)
              .map((r) => ({ size: r.en, homes: r.homes, low_usd: r.low, typical_usd: r.mid, high_usd: r.high })),
          };
        })
        .filter((r) => r.rents.length);
      const date = factsDate(new Date().toISOString(), "en");
      const text = rows.length
        ? [
            `Asking rents per month on ${SITE_NAME}, ${date}: the median, then the range half of the homes fall in.`,
            ...rows.map((r) =>
              [
                `${r.area} (${r.url})`,
                ...r.rents.map((x) => `- ${x.size}: ${usd(x.typical_usd)} (${usd(x.low_usd)} to ${usd(x.high_usd)}, ${x.homes} homes)`),
              ].join("\n"),
            ),
          ].join("\n\n")
        : "There are fewer than 5 such homes on the site now, too few for a typical rent. Try without bedrooms, or another area.";
      return ok(text, { date, areas: rows });
    },
  );

  server.registerTool(
    "send_rental_request",
    {
      title: "Send a rental request",
      description: `Send a renter's enquiry to ${SITE_NAME}, about one home or as a general request for suggestions. It shares the renter's email and the details given here with us and, for one home, with the agent or owner who lists it. The renter gets an email straight away; then we ask the agent and write back. Free for renters. Requires the renter's own email and their agreement to send it.`,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
      inputSchema: z.object({
        email: z.string().max(200).describe("The renter's own email address, given by the renter for this request"),
        user_consent: z
          .boolean()
          .describe("true only when the renter asked to send this and agreed to share these details with us and the agent or owner of the home"),
        home: z.string().max(300).optional().describe("Listing id, slug or link. Leave out for a general request."),
        area: z.string().max(100).optional().describe("Preferred area, for a general request"),
        budget_range: z.string().max(80).optional().describe("For example $600-900/month"),
        move_date: z.string().max(10).optional().describe("YYYY-MM-DD"),
        length_of_stay: z.string().max(80).optional().describe("For example 6 months"),
        whatsapp: z.string().max(40).optional().describe("With country code, only if the renter wants to be contacted there"),
        notes: z.string().max(2000).optional().describe("What the renter asked us to know, such as pets or viewing times"),
      }),
      outputSchema: z.object({ sent: z.boolean(), message: z.string() }),
    },
    async ({ home, ...fields }) => {
      const ip = clientKey(request);
      // The public API does the checks, the limit and the sending, so both follow one consent rule.
      const res = await sendRequest(
        new Request(absoluteUrl("/api/requests"), {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
          body: JSON.stringify({ ...fields, apartment: home, agent_name: (await assistantAt(ip)) ?? "MCP" }),
        }),
      );
      const body = (await res.json()) as { ok: boolean; message?: string; error?: string; fields?: Record<string, string> };
      if (!body.ok) return fail(["The request was not sent.", body.error, ...Object.values(body.fields ?? {})].filter(Boolean).join(" "));
      const message = body.message ?? "Request received.";
      return ok(message, { sent: true, message });
    },
  );

  return server;
}
