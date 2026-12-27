import type { AmenityKey, BrowseQuery } from "./apartment-search-params";

/**
 * Reads a typed search such as "2 bedrooms with a pool near the beach, under $600" into filters, with plain rules:
 * no AI call, so it is free and instant. English and Vietnamese. Words it does not know are kept in `q` and
 * looked up in the listing's text, which finds streets and buildings.
 */

const AREA_WORDS: [RegExp, string][] = [
  [/\b(an bang|cam an|cua dai)\b/, "HA-B"],
  [/\b(hoi an|old town|pho co)\b/, "HA-A"],
  [/\b(an thuong|my an)\b/, "DN-A"],
  [/\b(son tra|phuoc my|my khe|pham van dong)\b/, "DN-B"],
  [/\b(hai chau|city cent(er|re)|downtown|trung tam)\b/, "DN-C"],
  [/\b(thanh khe|airport|san bay)\b/, "DN-D"],
  [/\b(fpt( city)?|hoa hai|ngu hanh son)\b/, "DN-E"],
  [/\b(lien chieu)\b/, "DN-F"],
  [/\b(cam le|hoa xuan)\b/, "DN-G"],
  [/\b(hoa vang)\b/, "DN-H"],
];

const AMENITY_WORDS: [RegExp, AmenityKey][] = [
  [/\b(pet( |-)?friendly|pets?( allowed)?|dogs?|cats?|thu cung|nuoi cho|nuoi meo)\b/, "pets"],
  [/\b((swimming )?pool|ho boi|be boi)\b/, "pool"],
  [/\b(gym|fitness|phong tap)\b/, "gym"],
  [/\b((sea|ocean|beach) ?view|view bien|huong bien)\b/, "sea_view"],
  [/\b((near|close to|by|next to|walk(ing distance)? to) (the )?(beach|sea)|beach ?(front|side)?|gan bien)\b/, "beach"],
  [/\b(balcony|terrace|ban cong)\b/, "balcony"],
  [/\b(washer|washing machine|laundry|may giat)\b/, "washer"],
  [/\b(desk|workspace|office|work from home|ban lam viec)\b/, "desk"],
];

const TYPE_WORDS: [RegExp, string][] = [
  [/\b(serviced apartments?|can ho dich vu)\b/, "serviced"],
  [/\b(villas?|biet thu)\b/, "villa"],
  [/\b(houses?|nha nguyen can)\b/, "house"],
];

/** Words that say nothing we can filter on. */
const FILLER = new Set(
  ("a an the and or with in on at of to for from by near close is it i im we my me need want looking look find search show " +
    "please rent rental rentals renting apartment apartments flat flats condo home homes place unit room rooms da nang danang " +
    "vietnam month months monthly per long short term stay max maximum min budget about around up usd dollars price cheap " +
    "affordable nice good quiet modern new clean big small large cozy bright safe area that has have can ho nha thue cho o tai co gan " +
    "thang gia duoi tren khoang can tim yen tinh dep re phong private lease contract under over mot").split(" "),
);

export function cleanKeyword(value: string | null | undefined): string {
  return (value ?? "").replace(/[^\p{L}\p{N}\s'&.-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

const plain = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[’']/g, "");

const NUMBER_WORDS: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6" };

/** "600", "1,200", "1.2k" and "15 tr" / "15 million" (đồng) as US dollars. */
function dollars(num: string, unit = ""): number | undefined {
  const n = Number(num.replace(/,(?=\d{3})/g, ""));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  if (/^(m|mil|million|tr|trieu)$/.test(unit)) return Math.round((n * 1e6) / 26_000 / 10) * 10;
  if (unit === "k") return n * 1000;
  return n;
}

export function parseSearchText(text: string, areas: { id: string }[]): Partial<BrowseQuery> {
  const q: Partial<BrowseQuery> = {};
  let s = ` ${plain(text.slice(0, 200)).replace(/\b(one|two|three|four|five|six)\b/g, (w) => NUMBER_WORDS[w])} `;
  const take = (re: RegExp): RegExpMatchArray | null => {
    const m = s.match(re);
    if (m) s = s.replace(re, " ");
    return m;
  };

  const AMOUNT = String.raw`\$?\s?(\d[\d,.]*)\s?(k|m|mil|million|tr|trieu)?\b\s?(?:usd|dollars|\$)?`;
  const range = take(new RegExp(String.raw`${AMOUNT}\s?(?:-|–|to|den)\s?${AMOUNT}(?!\s?(?:months?|thang|bed|br|pn|phong))`));
  if (range) {
    q.minPrice = dollars(range[1], range[2] ?? range[4]);
    q.maxPrice = dollars(range[3], range[4]);
  } else {
    const max = take(new RegExp(String.raw`(?:under|below|less than|up to|max(?:imum)?|budget(?: of)?|duoi|toi da|<)\s?${AMOUNT}(?!\s?(?:months?|thang))`));
    if (max) q.maxPrice = dollars(max[1], max[2]);
    const min = take(new RegExp(String.raw`(?:over|above|more than|at least|tren|>)\s?${AMOUNT}(?!\s?(?:months?|thang|bed|br|pn|phong))`));
    if (min) q.minPrice = dollars(min[1], min[2]);
    // A bare price is what someone can pay at most.
    const bare = !max && !min ? take(/\$\s?(\d[\d,.]*)(k)?|(\d[\d,.]*)\s?(usd|dollars|\$|million|mil|tr\b|trieu)/) : null;
    if (bare) q.maxPrice = bare[1] ? dollars(bare[1], bare[2]) : dollars(bare[3], bare[4]);
  }

  const beds = take(/(\d)\s?\+?\s?-?\s?(?:bed ?rooms?|beds?|br|bdr|pn|phong ngu)\b/);
  if (beds) q.unitType = Number(beds[1]) >= 3 ? "3br" : beds[1] === "0" ? "studio" : `${beds[1]}br`;
  else if (take(/\bstudios?\b/)) q.unitType = "studio";

  const stay = take(/(\d{1,2})\s?-?\s?(?:months?|thang)\b/);
  if (stay) q.maxLeaseMonths = Number(stay[1]);
  else if (take(/\b(?:a|1) year\b|\b1 nam\b/)) q.maxLeaseMonths = 12;
  else if (take(/\bshort( |-)?(term|stays?)\b|\bngan han\b/)) q.maxLeaseMonths = 3;

  if (!take(/\bunfurnished\b/) && take(/\b(?:fully )?furnished\b|\b(?:day du |full )?noi that\b/)) q.furnishedOnly = true;
  for (const [re, type] of TYPE_WORDS) if (!q.propertyType && take(re)) q.propertyType = type;
  const features = AMENITY_WORDS.filter(([re]) => take(re)).map(([, key]) => key);
  if (features.length) q.features = features;
  for (const [re, id] of AREA_WORDS) if (!q.areaId && areas.some((a) => a.id === id) && take(re)) q.areaId = id;

  const left = new Set(s.split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !FILLER.has(w)));
  // Keep the visitor's own spelling, so Vietnamese names match with their accents.
  const words = cleanKeyword(text).split(" ").filter((w) => plain(w).split(/[^a-z0-9]+/).some((p) => left.has(p)));
  if (words.length) q.q = words.join(" ");
  return q;
}
