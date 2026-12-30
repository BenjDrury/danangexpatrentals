import { apartmentSlugUrl } from "@/lib/apartment-slug";

/** Groups we post in. The tag goes in every link and is saved as the source of a request (website/lib/came-from.ts). */
export const FACEBOOK_GROUPS = [
  { tag: "fb-expats-rental", name: "Apartments, Houses, Villas Rental in Da Nang - Hoi An Expats", url: "https://www.facebook.com/groups/203559903815711/", style: "numbered" },
  { tag: "fb-house-apartments", name: "House, Apartments for Rent DaNang", url: "https://www.facebook.com/groups/870200732837862/", style: "by-area" },
] as const;

export type FacebookGroup = (typeof FACEBOOK_GROUPS)[number];

export const HOMES_PER_POST = 5;
const MAX_PER_REALTOR = 2;

export type PostHome = {
  id: string;
  title: string;
  public_slug: string | null;
  main_image: string;
  estate_company_id: string;
  area_id: string;
  bedrooms: number;
  size_sqm: number | null;
  price_vnd: number;
  features: string[];
  min_lease_months: number | null;
  available_from: string | null;
  last_validity_check: string;
};

/**
 * Fills up to HOMES_PER_POST from `candidates` (most recently confirmed first): one home per realtor
 * while there are enough realtors, then a second one. `keep` stays in place when one home is swapped.
 */
export function pickHomes(candidates: PostHome[], exclude: Set<string>, keep: PostHome[] = []): PostHome[] {
  const picked = [...keep];
  for (let perRealtor = 1; perRealtor <= MAX_PER_REALTOR; perRealtor++) {
    for (const home of candidates) {
      if (picked.length >= HOMES_PER_POST) return picked;
      if (exclude.has(home.id) || picked.some((p) => p.id === home.id)) continue;
      if (picked.filter((p) => p.estate_company_id === home.estate_company_id).length >= perRealtor) continue;
      picked.push(home);
    }
  }
  return picked;
}

const AREAS: Record<string, string> = {
  "DN-A": "An Thuong / My An",
  "DN-B": "Son Tra",
  "DN-C": "Hai Chau (city centre)",
  "DN-D": "Thanh Khe",
  "DN-E": "Hoa Hai",
  "DN-F": "Lien Chieu",
  "DN-G": "Hoa Xuan",
  "DN-H": "Hoa Vang",
};
export const areaName = (id: string) => AREAS[id] ?? "Da Nang";

/** Listing features worth a mention, in this order. */
const FEATURES: [string, string][] = [
  ["Pet friendly", "pets welcome"],
  ["Pool", "pool"],
  ["Sea view", "sea view"],
  ["Near beach", "near the beach"],
  ["Balcony", "balcony"],
  ["Washing machine", "washing machine"],
  ["Workspace / desk", "desk"],
  ["Elevator", "elevator"],
  ["Furnished", "furnished"],
];

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function homeType(h: Pick<PostHome, "title" | "bedrooms">): string {
  return h.bedrooms < 1 || /studio/i.test(h.title) ? "studio" : `${h.bedrooms}-bedroom`;
}

const million = (vnd: number) => String(Math.round(vnd / 100_000) / 10);
const dollars = (vnd: number, rate: number) => `$${Math.round(vnd / rate / 5) * 5}`;

function details(h: PostHome, now: Date): string {
  const features = FEATURES.filter(([f]) => h.features.includes(f)).slice(0, 4).map(([, words]) => words);
  const from = h.available_from ? new Date(h.available_from) : null;
  return [
    h.size_sqm ? `${h.size_sqm} m²` : null,
    features.length ? capital(features.join(", ")) : null,
    h.min_lease_months ? `From ${h.min_lease_months} ${h.min_lease_months === 1 ? "month" : "months"}` : null,
    from && from > now ? `Free from ${from.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}` : null,
  ]
    .filter(Boolean)
    .map((s) => `${s}.`)
    .join(" ");
}

/** The homes in the order this group's text lists them. The photo download uses the same order. */
export function homesInOrder(homes: PostHome[], group: FacebookGroup): PostHome[] {
  if (group.style === "numbered") return homes;
  return [...homes].sort((a, b) => a.area_id.localeCompare(b.area_id) || a.price_vnd - b.price_vnd);
}

/**
 * The post for one group, written the way Benji would talk to people there: no pitch, no "our service".
 * Each group gets its own layout and wording, so the same text never appears twice.
 */
export function postText(picked: PostHome[], group: FacebookGroup, rate: number, now = new Date()): string {
  const homes = homesInOrder(picked, group);
  const prices = homes.map((h) => h.price_vnd);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const price = (h: PostHome) => `${million(h.price_vnd)} million (about ${dollars(h.price_vnd, rate)})`;
  const link = (h: PostHome) => `${apartmentSlugUrl(h)}?utm_source=${group.tag}`;

  if (group.style === "numbered") {
    const range = low === high ? `around ${million(low)} million VND a month` : `from ${million(low)} to ${million(high)} million VND a month`;
    return [
      `Hey everyone, Benji here. If you're looking for a place in Da Nang right now, here are ${homes.length} that came up recently, ${range}:`,
      ...homes.map((h, i) => [`${i + 1}. ${capital(homeType(h))} in ${areaName(h.area_id)}, ${price(h)}`, details(h, now), link(h)].filter(Boolean).join("\n")),
      "Photos are in the links. They're on my site, Da Nang Expat Rentals, and it's free to use. If you like one, ask me there or here, and I'll check with the agent if it's still free. Ask about the electricity price too, it can add up.",
    ].join("\n\n");
  }

  const areas = [...new Set(homes.map((h) => h.area_id))];
  return [
    `Anyone still looking for a place in Da Nang? I put together ${homes.length} homes for ${million(high)} million VND a month or less. Maybe one works for you.`,
    ...areas.map((id) =>
      [
        areaName(id),
        ...homes
          .filter((h) => h.area_id === id)
          .map((h) => [`• ${capital(homeType(h))}, ${price(h)}. ${details(h, now)}`.trim(), link(h)].join("\n")),
      ].join("\n"),
    ),
    "I run the site these are on, so if you have a question about one, just ask me here. I'll check with the agent if it's still free. It costs you nothing.",
    "Benji",
  ].join("\n\n");
}
