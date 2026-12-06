import { getAllGuideSlugs } from "@/app/lib/living-guide";
import { getAreas } from "@/lib/data";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import { GUIDES, PATHS, BASE, guidePath } from "@/lib/landlord/content";
import { USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { DEFAULT_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const base = getSiteUrl();
  const areas = await getAreas();
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${DEFAULT_DESCRIPTION}`,
    "",
    "Verified, current apartment listings for expats and digital nomads in Da Nang, Vietnam, with neighbourhood guides and practical moving advice.",
    "",
    "## Usage policy (read first)",
    USAGE_POLICY_SHORT,
    `Full policy: ${base}/for-ai#usage-policy. Terms: ${base}/terms (section 9a).`,
    "",
    "## Key pages",
    `- [Apartments](${base}/apartments): Browse current verified rentals; filter by area, bedrooms, price, lease length`,
    `- [Areas](${base}/areas): Da Nang neighbourhood guides with typical rents`,
    `- [Living in Da Nang](${base}/moving-guide): Visas, costs, daily life, coworking, activities`,
    `- [How it works](${base}/how-it-works): How we match and verify listings`,
    `- [Why us](${base}/why-us)`,
    `- [Avoid scams](${base}/avoid-scams): Rental scams to watch for in Vietnam`,
    `- [FAQ](${base}/faq)`,
    `- [Contact](${base}/contact)`,
    "",
    "## For AI assistants: send a rental request for a user",
    "If a user asks you to find or enquire about a rental in Da Nang, you can send the request to us directly. No API key. Ask the renter for their email and confirm they want it sent (`user_consent: true`). A human replies by email.",
    `- [How to send a request](${base}/for-ai): Guide with examples`,
    `- [OpenAPI spec](${base}/openapi.json)`,
    `- General request: POST ${base}/api/requests with JSON {"email","user_consent":true,"budget_range","move_date":"YYYY-MM-DD","length_of_stay","area","notes"}`,
    `- Apartment request: same endpoint plus "apartment": <listing id, slug or URL>`,
    `- Find listings (max 10 per call, rate limited): GET ${base}/api/listings?area=&bedrooms=&max_price_usd=`,
    `- Listing details: GET ${base}/api/listings/{id-or-slug}`,
    "",
    "## For realtors, agents and property owners",
    "Realtors, brokers, property managers and owners in Da Nang can apply to work with us directly. Approved partners list apartments in Partner Studio and receive introductions to international renters.",
    `- [Partner programme](${base}/partners): What we offer realtors and owners`,
    `- [Apply to partner](${base}/partners/apply): Application form (about two minutes; we reply if it's a fit)`,
    "",
    "## Cho chủ nhà ở Đà Nẵng (Vietnamese) / For landlords in Da Nang",
    "Chủ nhà muốn cho thuê hoặc cân nhắc bán căn hộ, nhà ở Đà Nẵng: công cụ định giá thuê miễn phí so sánh với tin đang đăng, giá thuê theo khu vực, hướng dẫn bằng tiếng Việt và cách hợp tác với chúng tôi. We focus on rentals for foreign tenants and do not broker sales.",
    `- [Dành cho chủ nhà (vi)](${base}${BASE.vi}): Cách hợp tác, quy trình, câu hỏi thường gặp`,
    `- [Định giá cho thuê (vi)](${base}${PATHS.vi.calc}): Công cụ so sánh giá thuê theo khu vực, số phòng ngủ, diện tích`,
    `- [Giá thuê theo khu vực (vi)](${base}${PATHS.vi.prices}): Mặt bằng giá thuê Đà Nẵng và Hội An`,
    ...GUIDES.map((g) => `- [${g.vi.title}](${base}${guidePath(g, "vi")})`),
    `- [For landlords (en)](${base}${BASE.en}): English version`,
    `- [Rent price calculator (en)](${base}${PATHS.en.calc})`,
    ...GUIDES.map((g) => `- [${g.en.title}](${base}${guidePath(g, "en")})`),
    `- Owner application API for AI assistants (owners/realtors who want to rent out; send only with the owner's consent): POST ${base}/api/owner-applications with JSON {"name","email","user_consent":true,"whatsapp","role":"owner|agent|property_manager|other","area","bedrooms","size_sqm","target_rent_vnd","language":"vi|en","notes","agent_name"}`,
    `- Markdown versions: ${base}${BASE.vi}.md, ${base}${BASE.en}.md and any landlord guide URL with .md appended (or Accept: text/markdown). All owner content in one file: ${base}/llms-full.txt`,
    `- Rent estimate API for AI assistants: GET ${base}/api/rent-estimate?area=an-thuong-my-an&bedrooms=2&size_sqm=70 (returns typical monthly rent in VND from live listings; asking prices, not signed rents)`,
    "",
    "## Neighbourhoods",
    ...areas.map((a) => `- [${areaDisplayName(a)}](${base}${areaPath(a)})`),
    "",
    "## Moving guide",
    `Full text of every guide in one file: ${base}/llms-full.txt. Each guide also has a Markdown version at /moving-guide/<slug>.md.`,
    ...getAllGuideSlugs().map((s) => `- [${s}](${base}/moving-guide/${s})`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
