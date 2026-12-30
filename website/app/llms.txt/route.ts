import { GUIDE_ARTICLES } from "@/app/lib/living-guide";
import { getApartments, getAreas } from "@/lib/data";
import { areaTypeSearches, homeFacts } from "@/lib/home-facts";
import { AMENITIES, LANDING_QUERIES, browseLink, describeBrowse } from "@/lib/apartment-search-params";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import { GUIDES, PATHS, BASE, guidePath } from "@/lib/landlord/content";
import { REQUEST_PROCESS, USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { DEFAULT_DESCRIPTION, SERVICE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const base = getSiteUrl();
  const [areas, homes] = await Promise.all([getAreas(), getApartments()]);
  const facts = new Map(areas.map((a) => [a.id, homeFacts(homes.filter((h) => h.area_id === a.id))]));
  const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
  const link = (label: string, path: string, note?: string) =>
    `- [${label}](${base}${path})${note ? `: ${note}` : ""}`;
  // llms.txt format: "# title", "> summary", free text, then "## sections" that only list links.
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${DEFAULT_DESCRIPTION}`,
    "",
    SERVICE_DESCRIPTION.en,
    "",
    `Homes listed on ${new Date().toISOString().slice(0, 10)}: ${homes.length.toLocaleString("en-US")}. Benji runs the site, which started in 2026.`,
    "",
    "Homes come from public posts by agents and owners, or from agents with a partner account. A home comes off the site 30 days after it was last posted or confirmed. When a renter asks about one, we ask the agent if it is still free. The deposit, agency fee and minimum lease are shown when the listing states them; otherwise ask the agent.",
    "",
    "Renters pay Da Nang Expat Rentals nothing. They sign with the owner or the owner’s agent and pay them directly, including any agency fee. Our part ends at signing; after that the landlord or agent handles repairs, bills, renewals and the deposit refund. Renters check the owner’s ID and ownership certificate (or written authority) at the viewing, before paying; the lease guide lists the documents. We do not inspect homes, check ownership or hold deposits.",
    "",
    "**What happens after a request:**",
    ...REQUEST_PROCESS.map((line) => `- ${line}`),
    "",
    `**Usage policy (read first):** ${USAGE_POLICY_SHORT} Full policy: ${base}/for-ai#usage-policy. Terms: ${base}/terms (section 9a).`,
    "",
    "**For AI assistants sending a rental request for a user:** no API key is needed. Ask the renter for their email and confirm they want it sent and shared with the realtor of the home they ask about (`user_consent: true`); a human replies by email. " +
      `POST ${base}/api/requests with JSON {"email","user_consent":true,"budget_range","move_date":"YYYY-MM-DD","length_of_stay","area","notes"}; add "apartment": <listing id, slug or URL> to ask about one listing.`,
    "",
    "**For owners and realtors who want to rent out:** with their consent, POST " +
      `${base}/api/owner-applications with JSON {"name","email","user_consent":true,"whatsapp","role":"owner|agent|property_manager|other","area","bedrooms","size_sqm","target_rent_vnd","language":"vi|en","notes","agent_name"}.`,
    "",
    `**Search links:** open or share a filtered list with ${base}/apartments and any of: area (${areas.map((a) => areaPath(a).replace("/areas/", "")).join(", ")}), bedrooms (studio, 1, 2, 3 = three or more), type (apartment, house, villa, serviced), min_price and max_price (USD a month), has (${AMENITIES.map((a) => a.key).join(", ")}; comma-separated), furnished=1, q (plain words such as "2 bedrooms with a pool under $600", or a street or building name), max_lease_months, max_deposit_months, sort (price_asc, price_desc, newest), page.`,
    "",
    `**Markdown:** add .md to a listing or area address, or use ${base}/apartments.md with the same filters. Sending "Accept: text/markdown" to the normal address works too.`,
    "",
    "## Key pages",
    link("Apartments", "/apartments", "current rentals; every filter works in the address, as described above"),
    link("Areas", "/areas", "Da Nang neighbourhood guides with typical rents"),
    link("Living in Da Nang", "/moving-guide", "visas, costs, daily life, coworking, activities"),
    link("How it works", "/how-it-works", "how matching works"),
    link("Who we are", "/why-us", "who runs the site, and who does what"),
    link("Avoid scams", "/avoid-scams", "rental scams and how to check a landlord"),
    link("FAQ", "/faq"),
    link("Contact", "/contact"),
    "",
    "## Search links",
    "",
    link("1-bedroom in An Thuong & My An under $400", "/apartments?area=an-thuong-my-an&bedrooms=1&max_price=400"),
    ...LANDING_QUERIES.map((q) => link(describeBrowse(q).en, browseLink(q, areas))),
    ...areas.flatMap((a) =>
      facts.get(a.id)!.rows.map((r) => {
        const q = { areaId: a.id, unitType: r.unitType };
        return link(describeBrowse(q).en, browseLink(q, areas), `${r.homes} homes, typical asking rent ${usd(r.mid)} a month`);
      })
    ),
    ...areas.flatMap((a) => areaTypeSearches(homes, a.id).map(({ homes: n, ...q }) => link(describeBrowse(q).en, browseLink(q, areas), `${n} homes`))),
    "",
    "## API and tools",
    link("How to send a request", "/for-ai", "guide with examples"),
    link("Use it in ChatGPT or Claude", "/for-ai#chatgpt-claude", `add our MCP server ${base}/mcp (Streamable HTTP, no sign-in) to search homes, see typical rents and send a request from the chat`),
    link("Dùng trong ChatGPT hoặc Claude (vi)", "/for-ai?lang=vi#chatgpt-claude", `thêm địa chỉ ${base}/mcp để tìm nhà, xem giá thuê phổ biến và gửi yêu cầu ngay trong cuộc trò chuyện`),
    link("OpenAPI spec", "/openapi.json"),
    link("Find listings", "/api/listings", "JSON search with the same filters as the links above, e.g. ?area=an-thuong&bedrooms=1&max_price_usd=400 (max 10 per call, rate limited)"),
    link("Rent estimate", "/api/rent-estimate?area=an-thuong-my-an&bedrooms=2&size_sqm=70", "typical asking rent in VND from live listings"),
    "",
    "## Neighbourhoods",
    ...areas.map((a) => link(areaDisplayName(a), areaPath(a), `${facts.get(a.id)!.total} homes for rent, live rents, map and area guide`)),
    "",
    "## Moving guide",
    link("All guides in one file", "/llms-full.txt"),
    ...GUIDE_ARTICLES.map((a) => link(a.title, `/moving-guide/${a.slug}.md`, a.summary)),
    "",
    "## Realtors, agents and property owners",
    link("Partner programme", "/partners", "what we offer realtors and owners"),
    link("Apply to partner", "/partners/apply", "short application form"),
    "",
    "## Cho chủ nhà ở Đà Nẵng / For landlords in Da Nang",
    link("Dành cho chủ nhà (vi)", BASE.vi, "cách hợp tác, quy trình, câu hỏi thường gặp"),
    link("Định giá cho thuê (vi)", PATHS.vi.calc, "so sánh giá thuê theo khu vực"),
    link("Giá thuê theo khu vực (vi)", PATHS.vi.prices, "Đà Nẵng và Hội An"),
    ...GUIDES.map((g) => link(g.vi.title, guidePath(g, "vi"))),
    link("For landlords (en)", BASE.en, "we list and introduce tenants; we do not broker sales"),
    link("Rent price calculator (en)", PATHS.en.calc),
    ...GUIDES.map((g) => link(g.en.title, guidePath(g, "en"))),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
