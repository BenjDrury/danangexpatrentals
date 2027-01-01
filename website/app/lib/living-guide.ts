import { ELECTRICITY, ELECTRICITY_SOURCES, RENTAL_TYPE_GUIDES } from "./living-guide-rentals";

export type GuidePriceRow = {
  item: string;
  price: string;
  note?: string;
};

export type GuideBlock =
  | { type: "intro"; text: string }
  | { type: "prices"; title: string; rows: GuidePriceRow[]; footnote?: string }
  | { type: "list"; title: string; items: string[]; variant?: "steps" }
  /** Options side by side: one cell per column in every row. */
  | { type: "compare"; title: string; columns: string[]; rows: { label: string; cells: string[] }[] }
  | {
      type: "paragraph";
      title?: string;
      text: string;
      /** Optional deep link (e.g. to an area page or official site) */
      href?: string;
      linkLabel?: string;
      external?: boolean;
    }
  | {
      type: "links";
      title: string;
      items: { label: string; href: string; note?: string; external?: boolean }[];
    }
  | { type: "tips"; title: string; items: string[] }
  | { type: "faq"; title: string; items: { question: string; answer: string }[] }
  | {
      type: "figure";
      src: string;
      alt: string;
      caption?: string;
    }
  | {
      type: "tour";
      title: string;
      tagline: string;
      image: { src: string; alt: string; credit?: string };
      duration: string;
      cost: string;
      steps: string[];
      tip?: string;
      href?: string;
      linkLabel?: string;
    };

export type GuideArticle = {
  slug: string;
  title: string;
  hubLabel: string;
  summary: string;
  description: string;
  /** ISO date (YYYY-MM-DD) the guide first went live (from git history). Never change it. */
  published?: string;
  /** ISO date (YYYY-MM-DD) the content last changed. Bump it only when the text really changes. */
  updated?: string;
  heroImage?: { src: string; alt: string; caption?: string; position?: string };
  /** Show a strip of current verified apartments (real photos) after the article. */
  showListings?: boolean;
  blocks: GuideBlock[];
};

export function guideSectionId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

type TextBlock = Extract<GuideBlock, { title?: string }>;
export function guideSections(blocks: GuideBlock[]): { id: string; title: string }[] {
  const seen = new Set<string>();
  const out: { id: string; title: string }[] = [];
  for (const b of blocks) {
    const title = (b as TextBlock).title;
    if (!title || b.type === "tour") continue;
    const id = guideSectionId(title);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, title });
  }
  return out;
}

export function guideReadingMinutes(article: { summary: string; blocks: GuideBlock[] }): number {
  const words = JSON.stringify([article.summary, article.blocks])
    .replace(/"(type|title|href|linkLabel|src|alt|key)":/g, " ")
    .split(/\s+/).length;
  return Math.max(2, Math.round(words / 200));
}

const RAW_GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: "cost-of-living",
    heroImage: { src: "/danang-market-morning.jpg", alt: "Morning market stalls piled with fresh greens in Da Nang", position: "50% 55%" },
    title: "Cost of living in Da Nang in {year}",
    hubLabel: "Cost of living",
    summary:
      "Realistic example prices for food, transport, activities, and monthly budgets — so you can picture day-to-day life.",
    description:
      "Da Nang cost of living guide for expats: restaurant prices, coffee, Grab, surf lessons, gyms, utilities, and monthly budget examples.",
    published: "2026-07-26",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "Da Nang is still one of Vietnam’s more affordable coastal cities for international residents — but “cheap” depends on how you eat, move around, and where you live. Below are typical example prices in USD. Treat them as ballparks; inflation and neighbourhood matter.",
      },
      {
        type: "paragraph",
        title: "Planning your first month",
        text: "These are everyday prices. For the cash you need up front — deposit, first rent, setup — use the first-month budget.",
        href: "/moving-guide/moving-costs",
        linkLabel: "See the first-month budget",
      },
      {
        type: "prices",
        title: "Eating out — local & casual",
        rows: [
          { item: "Cơm / bún / phở at a local spot", price: "$1.50–3", note: "Hearty lunch or dinner" },
          { item: "Bánh mì", price: "$0.80–1.50" },
          { item: "Fresh juice / smoothie", price: "$1–2" },
          { item: "Iced coffee (cà phê sữa đá)", price: "$1–1.50", note: "Street or small café" },
          { item: "Beer at a local quán", price: "$0.80–1.50" },
        ],
        footnote: "Local food is where Da Nang stays genuinely inexpensive.",
      },
      {
        type: "prices",
        title: "Cafés & Western-style dining",
        rows: [
          { item: "Specialty coffee / flat white", price: "$2–3.50", note: "Expat café strips" },
          { item: "Brunch plate / avocado toast set", price: "$6–12" },
          { item: "Burger + fries at a casual spot", price: "$6–10" },
          { item: "Pizza (personal / share)", price: "$7–14" },
          { item: "Mid-range dinner for two", price: "$20–40", note: "Nice but not fancy" },
          { item: "Nice seafood / date-night dinner for two", price: "$40–80+" },
          { item: "Cocktail at a beach bar", price: "$5–9" },
        ],
      },
      {
        type: "prices",
        title: "Groceries & cooking at home",
        rows: [
          { item: "Weekly market shop (1 person, local)", price: "$15–25" },
          { item: "Weekly supermarket mix (import extras)", price: "$30–55" },
          { item: "Imported cheese / specialty items", price: "Premium", note: "Often 2–4× home prices" },
          { item: "Big bottle of water delivery", price: "$0.50–1" },
        ],
        footnote: "Cooking local ingredients keeps costs low; Western pantry staples add up quickly.",
      },
      {
        type: "prices",
        title: "Getting around",
        rows: [
          { item: "GrabBike across town", price: "$1–3" },
          { item: "GrabCar short trip", price: "$3–7" },
          { item: "Motorbike rental (monthly)", price: "$60–120", note: "Depends on bike & season" },
          { item: "Petrol for light weekly use", price: "$5–15 / mo", note: "About $0.70 a litre in December 2026" },
          { item: "Motorbike taxi / xe ôm short hop", price: "$1–2" },
        ],
      },
      {
        type: "prices",
        title: "Beach, sport & fun",
        rows: [
          { item: "Surf lesson (group / intro)", price: "$20–40", note: "My Khe / Son Tra area" },
          { item: "Surfboard rental (half day)", price: "$10–20" },
          { item: "Yoga drop-in class", price: "$8–15" },
          { item: "Gym membership", price: "$10–60 / mo", note: "Local gym → club with a pool" },
          { item: "Massage (60–90 min)", price: "$8–25", note: "Local → spa range" },
          { item: "Movie ticket", price: "$3–6" },
          { item: "Day trip to Hội An (Grab / bus)", price: "$5–25", note: "Depends on transport" },
        ],
      },
      {
        type: "prices",
        title: "Home & work basics (beyond rent)",
        rows: [
          { item: "Electricity + water (modest AC use)", price: "$25–60 / mo" },
          { item: "Electricity (heavy AC / hot months)", price: "$60–120+ / mo" },
          { item: "Home fibre internet", price: "$10–20 / mo" },
          { item: "Coworking day pass", price: "$4–12" },
          { item: "Coworking monthly desk", price: "$60–160" },
          { item: "Laundry (wash & fold)", price: "$1–2 / kg" },
          { item: "House cleaner (half day)", price: "$10–20" },
        ],
      },
      {
        type: "prices",
        title: "Rough monthly lifestyle budgets (excluding rent)",
        rows: [
          { item: "Lean local lifestyle", price: "$250–400", note: "Mostly Vietnamese food, bike, few extras" },
          { item: "Comfortable expat mix", price: "$450–700", note: "Cafés, some Western meals, activities" },
          { item: "Comfortable + social", price: "$700–1,100+", note: "Regular dining out, sport, coworking" },
        ],
        footnote:
          "Add rent on top — often $300–700 for a comfortable studio/1BR in popular areas. Deposits when starting a lease are usually 1–2 months.",
      },
      {
        type: "tips",
        title: "Quick tips",
        items: [
          "Housing is usually your biggest line item — neighbourhood and finish matter more than city averages.",
          "If you eat local most days and grab Western food a few times a week, costs stay very manageable.",
          "AC use in summer can surprise people on electricity bills — ask about average bills before signing.",
          "Prices above are approximate USD examples for orientation, not quotes.",
        ],
      },
    ],
  },
  {
    slug: "neighbourhoods",
    heroImage: { src: "/danang-my-khe.jpg", alt: "Aerial view of My Khe beach and the Da Nang coastline", position: "50% 50%" },
    title: "Best areas to live in Da Nang in {year}: rent, beach and noise compared",
    hubLabel: "Best areas",
    summary:
      "An Thuong, Son Tra, Hai Chau and the quieter south side by side: today’s rents, the walk to the beach, noise, flooding and who each area suits.",
    description:
      "Where to live in Da Nang: An Thuong vs Son Tra, Hai Chau, Hoa Hai and FPT City compared by live rents, walk to the beach, noise, flooding and new ward names.",
    published: "2026-07-26",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "The Han River splits Da Nang in two. The beach side, on the east, has Son Tra in the north, then My An and An Thuong, then Hoa Hai and FPT City in the south. The city side, on the west, has Hai Chau in the centre, with Thanh Khe and Lien Chieu beyond it. Choose the side first, then the area, then the street.",
      },
      {
        type: "compare",
        title: "Da Nang areas side by side",
        columns: ["Suits", "Getting around", "The trade-off"],
        rows: [
          {
            label: "An Thuong & My An",
            cells: ["First stays, remote work, meeting people", "On foot for most things", "Bars, building work and visitors; calmer in the residential streets of My An"],
          },
          {
            label: "Son Tra (Phuoc My)",
            cells: ["Longer stays near the beach, families", "Motorbike or Grab for cafés and errands", "Fewer cafés close by; heavy traffic on the main beach roads"],
          },
          {
            label: "Hai Chau",
            cells: ["City life, office work, local food", "Shops and services close; the beach is a 10–15 minute ride", "Traffic noise, and some central streets flood"],
          },
          {
            label: "Hoa Hai & FPT City",
            cells: ["Families, more space, quiet evenings", "Motorbike or car for almost everything", "Far from the centre, little open at night"],
          },
          {
            label: "Hoa Xuan & Cam Le",
            cells: ["Families who want a newer house by the river", "Motorbike or car", "No beach on foot; some low streets flood"],
          },
          {
            label: "Thanh Khe",
            cells: ["Lower budgets, working in the city", "Motorbike", "Dense, busy and near the airport"],
          },
        ],
      },
      {
        type: "compare",
        title: "An Thuong vs Son Tra",
        columns: ["An Thuong & My An", "Son Tra (Phuoc My)"],
        rows: [
          { label: "Feels like", cells: ["A compact grid of cafés, restaurants, gyms and bars", "A residential beach district with more Vietnamese neighbours"] },
          { label: "Without a motorbike", cells: ["Works well", "Possible close to the beach; most people ride or use Grab"] },
          { label: "Evenings", cells: ["Lively, and loud on the bar streets", "Calmer on side streets, busy on the beach roads"] },
          { label: "Working from home", cells: ["Coworking and cafés on foot; check for noise and building work", "Quieter for calls; coworking is a ride away"] },
          { label: "Meeting people", cells: ["Easy, with many newcomers", "Slower, and more local"] },
          { label: "Usually the better pick for", cells: ["A first month or two, or life on foot", "Six months or more on a calmer street"] },
        ],
      },
      {
        type: "paragraph",
        title: "Which of the two should you choose?",
        text: "Rent and the walk to the beach may not decide it: when we compared our listings on 26 December 2026, the two areas were close on both, and the table above has today’s figures. What differs is the evening and how you get around. Choose An Thuong if you arrive alone, don’t ride a motorbike or want to meet people in your first weeks. Choose Son Tra if you sleep lightly, take calls at home or plan to stay longer. If you’re torn, look at the residential streets of My An, between the two in feel: you can walk to An Thuong and still sleep away from the bars.",
        href: "/areas/phuoc-my-son-tra",
        linkLabel: "Read the Son Tra area guide",
      },
      {
        type: "paragraph",
        title: "My An and An Thuong",
        text: "My An is the ward name people still use; An Thuong is the grid of numbered streets inside it, by My Khe Beach. Cafés, Western food, gyms and coworking are within walking distance, so it’s the simplest place to start. The noise changes from one street to the next. Ask which bars are within 100 metres, and visit after 9 pm before you sign.",
        href: "/areas/an-thuong-my-an",
        linkLabel: "Read the An Thuong and My An area guide",
      },
      {
        type: "paragraph",
        title: "Son Tra and Phuoc My",
        text: "In adverts, “Son Tra” usually means the streets north of An Thuong, from Phuoc My up towards the peninsula. It’s more residential, with easy beach mornings and fewer places aimed at foreigners. Homes one or two streets behind the main beach road are quieter than those on it. On paper, Phuoc My is now in An Hai ward, not Son Tra ward, so check the address on the lease.",
        href: "/apartments?area=phuoc-my-son-tra",
        linkLabel: "See homes in Son Tra",
      },
      {
        type: "paragraph",
        title: "Hai Chau, the city centre",
        text: "Hai Chau is the working city on the west bank: markets, banks, hospitals, government offices and local food are close, and the riverside is good for evening walks. It suits you if you work in the city or want daily life among Vietnamese neighbours. Riverside towers and small inland apartments share the same area name, so rents vary a lot. Compare buildings, not only the area average.",
        href: "/areas/hai-chau-core",
        linkLabel: "Read the Hai Chau area guide",
      },
      {
        type: "paragraph",
        title: "Hoa Hai and FPT City, the quieter south",
        text: "South of My An the streets get wider and the houses newer. Families and people on longer leases come here for space and quiet. Plan on a motorbike or car: cafés, the centre and most evening life are a ride away. If you like the south because of Hoi An, compare living in Hoi An itself too.",
        href: "/areas/fpt-city-hoa-hai",
        linkLabel: "Read the Hoa Hai and FPT City area guide",
      },
      {
        type: "paragraph",
        title: "River side or beach side?",
        text: "Hai Chau puts you near the river, services and local food, and the beach is a 10–15 minute ride. The beach side (Son Tra, My An, Hoa Hai) gives you mornings by the water and sea air. That air has a cost: salt is hard on electronics, motorbikes and anything metal, and seafront towers catch more wind in the storm season. Check for rust and damp when you view.",
      },
      {
        type: "paragraph",
        title: "Which areas flood in the rainy season?",
        text: "Flooding depends on the street more than the area, and the heaviest rain usually falls from October to December. We read five Vietnamese news reports on floods in October 2022, October 2023, November 2024 and November 2025. They name central streets most often: Nguyen Van Linh (about 0.5 m in November 2025), alleys off Trung Nu Vuong in Hai Chau (over 1 m in places in November 2024) and Khe Can in Thanh Khe (40–50 cm in October 2022). They also name part of Hoa Xuan and, in 2022, the coast road in Son Tra. None names An Thuong or My An, but that doesn’t mean those streets stay dry. Ask the neighbours how high the water came last year, look for a tide line on ground-floor walls, and rent above the ground floor if you’ll be here in autumn.",
      },
      {
        type: "paragraph",
        title: "The ward on your lease may have another name",
        text: "Since 1 July 2025 Da Nang has no districts, and its wards are larger. My An, An Thuong, Khue My and Hoa Hai are all in Ngu Hanh Son ward. Phuoc My and the southern part of old Son Tra are in An Hai ward. The north, around Tho Quang and Man Thai, is Son Tra ward. Central Hai Chau is split between Hai Chau ward and Hoa Cuong ward. People, maps and adverts still use the old names, so you’ll need both.",
        href: "/moving-guide/new-ward-names",
        linkLabel: "See the full list of old and new wards",
      },
      {
        type: "list",
        title: "Choose by how you live",
        items: [
          "New in town and working remotely: An Thuong or My An.",
          "Quiet street, still close to the beach: the side streets of Son Tra (Phuoc My), or residential My An.",
          "No motorbike: An Thuong or My An. In Hai Chau you can walk to shops, but not to the beach.",
          "City life and local food: Hai Chau.",
          "Children, a house or a garden: Hoa Hai, FPT City, Hoa Xuan or Son Tra. Choose the school first, then the area.",
          "Lowest rent: compare FPT City, Hoa Xuan and Thanh Khe in the table above, and add the cost of a motorbike.",
        ],
      },
      {
        type: "list",
        title: "Check the street, not just the area",
        items: [
          "Visit twice: once in the evening and once on a weekday morning. Karaoke, bars, a construction site or a busy junction can change a quiet area street by street.",
          "Working from home? Ask which internet provider the building uses (fibre from VNPT, Viettel or FPT is common), and run a speed test and a video call during the viewing.",
          "Walk to the nearest café, supermarket, pharmacy and coworking space you would really use, and time it.",
          "With children: check the walk or ride to school, whether there are pavements, and how heavy the traffic is at school-run times.",
          "Look at your window view and the plot next door: empty land today can be a building site next year.",
        ],
      },
      {
        type: "links",
        title: "Homes for rent by area",
        items: [
          { label: "One-bedroom apartments in An Thuong and My An", href: "/apartments?area=an-thuong-my-an&bedrooms=1", external: false },
          { label: "One-bedroom apartments in Son Tra", href: "/apartments?area=phuoc-my-son-tra&bedrooms=1", external: false },
          { label: "Two-bedroom apartments in Hai Chau", href: "/apartments?area=hai-chau-core&bedrooms=2", external: false },
          { label: "Homes in Hoa Hai and FPT City", href: "/areas/fpt-city-hoa-hai", external: false },
          { label: "Homes near the beach, all areas", href: "/apartments?has=beach", external: false },
        ],
      },
      {
        type: "links",
        title: "Sources",
        items: [
          {
            label: "Resolution 1659/NQ-UBTVQH15 on Da Nang’s wards (Government news portal, in Vietnamese)",
            href: "https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-quyet-so-1659-nq-ubtvqh15-sap-xep-cac-dvhc-cap-xa-cua-thanh-pho-da-nang-nam-2025-119250616202714604.htm",
            note: "Which old wards are in each new ward, in use since 1 July 2025",
            external: true,
          },
          {
            label: "Flooding on 3 November 2025 (Sài Gòn Giải Phóng, in Vietnamese)",
            href: "https://www.sggp.org.vn/da-nang-mua-lon-gay-ngap-nhieu-noi-hang-chuc-ho-dan-duoc-di-doi-khan-cap-post821426.html",
            note: "Nguyen Van Linh, Hoa Khanh, Hoa Xuan",
            external: true,
          },
          {
            label: "Flooding on 5 November 2024 (Sài Gòn Giải Phóng, in Vietnamese)",
            href: "https://www.sggp.org.vn/mua-lon-nhieu-khu-vuc-da-nang-ngap-sau-trong-nuoc-post766849.html",
            note: "Trung Nu Vuong and other central streets",
            external: true,
          },
          {
            label: "Flooding on 13 October 2023 (Pháp Luật TP.HCM, in Vietnamese)",
            href: "https://plo.vn/nhieu-tuyen-duong-o-da-nang-ngap-do-mua-lon-post756325.html",
            note: "Hai Chau, Thanh Khe and Lien Chieu",
            external: true,
          },
          {
            label: "Flooding on 14 October 2022 (Nhân Dân, in Vietnamese)",
            href: "https://nhandan.vn/ocop/da-nang-mua-lon-lien-tuc-nhieu-khu-vuc-ngap-sau-post719995.html",
            note: "Depths by street in Thanh Khe and Hai Chau",
            external: true,
          },
          {
            label: "Flooding on 15 October 2022 (Nhân Dân, in Vietnamese)",
            href: "https://nhandan.vn/ocop/tap-trung-ung-cuu-nguoi-dan-trong-tran-ngap-lut-lich-su-post720035.html",
            note: "Son Tra coast road, Hai Chau and Thanh Khe",
            external: true,
          },
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "What is the best area in Da Nang for a first-time expat?",
            answer:
              "An Thuong and My An are the simplest start: cafés, coworking, restaurants and My Khe Beach are within walking distance, so you don’t need a motorbike in your first weeks. Take a short lease if you can, then look at Son Tra or Hai Chau once you know the city.",
          },
          {
            question: "Is An Thuong or Son Tra better for a long-term rental?",
            answer:
              "Son Tra suits most people staying six months or more who want a calmer, residential street by the beach and are happy to ride to cafés. An Thuong suits people who want everything on foot and a social scene. Compare today’s asking rents for both, then visit each in the evening and decide on noise.",
          },
          {
            question: "Which quiet area of Da Nang is still close to the beach?",
            answer:
              "Look at the side streets of Son Tra (Phuoc My) and the residential streets of My An, one or two blocks away from the beach road and the An Thuong bars. Hoa Hai is quieter still, but you’ll ride to most things.",
          },
          {
            question: "Which area of Da Nang is safest for expats?",
            answer:
              "There isn’t one safest area. Da Nang is generally seen as a calm city, and the problems newcomers mention most are traffic and petty theft such as phone snatching, not violent crime. Safety and comfort change street by street, so judge the specific street: lighting, traffic, building security and how it feels at night.",
          },
          {
            question: "Where should a remote worker live in Da Nang for quiet and good internet?",
            answer:
              "My An and An Thuong put cafés and coworking within walking distance; the residential streets of Son Tra and the quieter south are calmer. In any area, internet depends on the building, so test the connection during the viewing rather than relying on the area’s reputation.",
          },
          {
            question: "Where do families usually live in Da Nang?",
            answer:
              "Families often look at Hoa Hai, FPT City and Hoa Xuan for houses and space, residential Son Tra for the beach, or Hai Chau to be near services. Distance to school usually decides it.",
          },
          {
            question: "Is An Thuong in Son Tra or Ngu Hanh Son?",
            answer:
              "An Thuong is in Ngu Hanh Son. It was in My An ward, Ngu Hanh Son district, and since 1 July 2025 it’s in Ngu Hanh Son ward. Son Tra starts to the north of it.",
          },
        ],
      },
    ],
  },
  {
    slug: "visas",
    heroImage: { src: "/danang-hero-bg.jpg", alt: "Da Nang skyline and Dragon Bridge at sunset", position: "50% 40%" },
    title: "Visas & staying legally in Vietnam ({year})",
    hubLabel: "Visas & stays",
    summary:
      "Practical orientation for short visits and longer stays — plus official places to check what applies to your nationality.",
    description:
      "Practical visa and stay notes for expats in Da Nang: official e-visa links, nationality checks, temporary residence registration, and housing timelines.",
    published: "2026-07-26",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "Visa and residence rules change. This page is practical orientation for housing planning — not immigration advice. Always confirm with official government sources or a trusted visa agent before you rely on any pathway.",
      },
      {
        type: "paragraph",
        title: "Related guides",
        text: "Registration, residence cards, and lease length all interact with your visa. Start with how your address is registered, then see who qualifies for a residence card.",
        href: "/moving-guide/temporary-residence-registration",
        linkLabel: "Read the residence registration guide",
      },
      {
        type: "paragraph",
        title: "Check what you need for your nationality",
        text: "Start on Vietnam’s official e-visa portal. You can apply for an e-visa there, check application status, and follow the government’s current entry rules. Some nationalities also qualify for short visa-exempt stays — that list and the allowed length change over time, so verify on official sites rather than forums.",
        href: "https://evisa.gov.vn",
        linkLabel: "Open the official Vietnam e-visa portal",
        external: true,
      },
      {
        type: "list",
        title: "How long you can stay: exemptions and the e-visa",
        items: [
          "45 days without a visa until 14 March 2028: Denmark, Finland, France, Germany, Italy, Japan, Norway, Russia, South Korea, Spain, Sweden and the United Kingdom.",
          "45 days without a visa until 14 August 2028, for tourism: Belgium, Bulgaria, Croatia, Czechia, Hungary, Luxembourg, the Netherlands, Poland, Romania, Slovakia, Slovenia and Switzerland.",
          "Other exemptions run from 14 to 90 days, mostly for Southeast Asian passports. Check yours on the official list below.",
          "Every nationality can apply for an e-visa of up to 90 days: $25 for a single entry, $50 for multiple entries. Processing usually takes 3–5 working days.",
          "Staying longer than your exemption? Get the e-visa before you travel.",
        ],
      },
      {
        type: "links",
        title: "Official resources worth bookmarking",
        items: [
          {
            label: "Vietnam e-visa portal (apply & check status)",
            href: "https://evisa.gov.vn",
            note: "Immigration Department — use this, not lookalike commercial sites",
            external: true,
          },
          {
            label: "Alternate official e-visa system URL",
            href: "https://evisa.xuatnhapcanh.gov.vn",
            note: "Also used by immigration / border systems",
            external: true,
          },
          {
            label: "Vietnam’s tourism site: visa exemptions and e-visa fees",
            href: "https://vietnam.travel/plan-your-trip/visa-requirements",
            note: "The full list of exempt countries, with lengths of stay and conditions",
            external: true,
          },
        ],
      },
      {
        type: "tips",
        title: "E-visa tips (practical)",
        items: [
          "Apply only on official .gov.vn portals — third-party “e-visa helper” sites often charge markups and can mishandle applications.",
          "Passport details must match exactly, and your passport should have at least 6 months left when you enter.",
          "Save your application code and approved e-visa PDF before you travel.",
          "If your nationality has a short visa exemption, still check whether your planned stay is longer than the exempt period.",
        ],
      },
      {
        type: "paragraph",
        title: "Temporary residence registration (almost every stay)",
        text: "Foreigners in Vietnam are generally expected to be registered at their place of stay (temporary residence declaration / khai báo tạm trú). Hotels and many short-stay hosts do this automatically. When you rent an apartment, your landlord or building manager usually registers you with the local ward police — within 12 hours of your arrival, or 24 hours in remote areas. You’ll typically provide a passport copy, visa/entry proof, and the apartment address. Ask your agent or landlord who handles registration before you arrive with bags.",
      },
      {
        type: "list",
        title: "What to expect when you rent long-term",
        items: [
          "Registration is usually a landlord / agent / building task — confirm it in writing if you can.",
          "Keep soft copies of your passport bio page, visa/e-visa, and entry stamp or arrival record.",
          "If you change apartments, registration usually needs updating at the new address.",
          "Police checks are uncommon in daily life for most expats, but proper registration is still the normal compliance path.",
          "“Registered at an address” is not the same as holding a Temporary Residence Card (TRC).",
        ],
      },
      {
        type: "paragraph",
        title: "Longer stays & Temporary Residence Cards",
        text: "Staying beyond tourist / e-visa style visits usually means a different legal basis — for example work, investment, or family sponsorship — often paired with a Temporary Residence Card (TRC). Pathways, documents, and processing times vary a lot by case. For anything beyond a straightforward tourist entry, talk to a reputable immigration specialist early; don’t assume a series of short entries equals a stable long-lease setup.",
      },
      {
        type: "paragraph",
        title: "Why this matters for housing",
        text: "Your legal stay length affects how long you can sensibly commit to a lease, what deposit structure landlords expect, and how early you should lock a place before arrival. Build flexibility into move-in dates when your paperwork is still in motion.",
      },
      {
        type: "list",
        title: "Common situations people plan around",
        items: [
          "Short stay (weeks to a few months): prioritize flexible or shorter leases; verify what’s actually available for your dates.",
          "Multi-month remote work stay: combine housing search with a clear exit or extension plan, and confirm registration with the landlord.",
          "Longer residency ambitions: speak with a specialist early about work/TRC pathways before signing a long lease.",
          "Border runs / extensions: rules and enforcement change — don’t treat forum anecdotes as policy.",
        ],
      },
      {
        type: "tips",
        title: "Practical checklist",
        items: [
          "Confirm your intended length of stay before signing anything long.",
          "Ask landlords/agents what documents they need from foreigners and who files temporary residence registration.",
          "Keep digital and paper copies of passport, e-visa/entry proof, and any registration confirmation you receive.",
          "If someone guarantees a visa “package” bundled with housing, get details in writing and verify independently.",
          "We can help with apartments either way — immigration strategy should sit with a proper advisor.",
        ],
      },
      {
        type: "paragraph",
        text: "When you’re ready on dates and budget, we can match you with apartments that fit how long you want to stay — whether that’s a few months or longer.",
      },
    ],
  },
  {
    slug: "remote-work",
    heroImage: { src: "/guides/remote-work.jpg", alt: "A coffee shop in Da Nang", position: "50% 50%" },
    title: "Internet, cafés & coworking",
    hubLabel: "Work & wifi",
    summary:
      "How workable Da Nang is for remote jobs: home fibre, café wifi reality, and when coworking is worth it.",
    description:
      "Remote work in Da Nang: home internet, café wifi, coworking costs, and apartment tips for reliable Zoom days.",
    published: "2026-07-26",
    updated: "2026-12-30",
    blocks: [
      {
        type: "intro",
        text: "Da Nang is genuinely friendly to remote work — especially in the main expat neighbourhoods. The difference between a smooth setup and a frustrating one is usually home internet quality, backup options, and whether your apartment is quiet enough for calls.",
      },
      {
        type: "prices",
        title: "Typical work-setup costs",
        rows: [
          { item: "Home fibre (monthly)", price: "$10–20", note: "Widely available in expat areas" },
          { item: "4G/5G backup SIM data", price: "$5–15 / mo" },
          { item: "Coworking day pass", price: "$4–12" },
          { item: "Coworking monthly hot desk", price: "$60–160" },
          { item: "Café laptop session (drink)", price: "$2–5" },
        ],
      },
      {
        type: "list",
        title: "Café wifi vs home vs coworking",
        items: [
          "Home fibre: best default for daily meetings — ask the agent/landlord what speed is installed and average reliability.",
          "Cafés: great for variety and community; wifi quality varies a lot. Fine for async work; riskier for back-to-back calls.",
          "Coworking: worth it if you need meeting rooms, stable uptime, printing, or a clearer work/life split.",
          "Backup plan: a local eSIM/data SIM has saved many Zoom days when the building fibre blips.",
        ],
      },
      {
        type: "tips",
        title: "Apartment tips for remote workers",
        items: [
          "Tell us if you need a quiet desk space, strong AC in the work corner, and fibre already on.",
          "Street-facing units on busy café roads can be lively — great vibe, worse for calls.",
          "Higher floors or courtyard-facing rooms are often calmer for meetings.",
          "Test speed after move-in and keep the ISP contact handy; English support varies.",
        ],
      },
      {
        type: "paragraph",
        title: "Where people usually base",
        text: "My An / An Thuong remain the easiest for café density and coworking access. Beach corridors can work beautifully with a solid home setup. Quieter southern areas are fine for focused work if you’re happy commuting for social/café days.",
      },
      {
        type: "paragraph",
        title: "Browse the coworking registry",
        text: "We’re keeping a live, database-backed list of coworking patterns and desk options around the city — prices and neighbourhood notes included.",
        href: "/moving-guide/coworking",
        linkLabel: "Open the coworking registry",
      },
    ],
  },
  {
    slug: "daily-life",
    heroImage: { src: "/danang-my-khe-hotels.jpg", alt: "Daily life along Da Nang’s coastline", position: "50% 60%" },
    title: "Daily life in Da Nang in {year}",
    hubLabel: "Daily life",
    summary:
      "How weeks actually feel — beach mornings, café work days, example day tours, weekend escapes, and the small logistics of settling in.",
    description:
      "Daily life in Da Nang for expats: example day tours with photos, beach routines, Hội An trips, Son Tra loops, markets, and settling-in tips.",
    published: "2026-07-26",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "Da Nang’s charm isn’t a checklist of attractions — it’s the rhythm. Warm mornings, cheap good food, beach access, and weekend trips that don’t need a big plan. Below are example days you can actually copy, plus the practical bits that make living here easy.",
      },
      {
        type: "figure",
        src: "/danang-my-khe.jpg",
        alt: "My Khe beach in Da Nang at soft light",
        caption: "My Khe — sunrise and late afternoon are the sweet spots.",
      },
      {
        type: "paragraph",
        title: "A weekday that works for most people: beach, work, beach",
        text: "Swim or walk early while it’s cooler → work block at home or a café → local lunch for a few dollars → another work block → beach walk, gym, or yoga → dinner somewhere simple. Evenings on the café strips are social; a few streets inland stay quieter. Your exact block matters more than the city average — that’s why neighbourhood fit is half the lifestyle.",
      },
      {
        type: "tour",
        title: "Beach morning + laptop afternoon",
        tagline: "The classic remote-worker day without leaving the coast.",
        image: {
          src: "/danang-my-khe-hotels.jpg",
          alt: "Beach corridor hotels and shoreline in Da Nang",
        },
        duration: "Half day → full day",
        cost: "~$8–20",
        steps: [
          "Sunrise walk or swim at My Khe / Son Tra beach (bring flip-flops, leave valuables light).",
          "Cà phê sữa đá or a flat white nearby — sit outside before it gets hot.",
          "Work block at home fibre, or hop a café if you want background energy.",
          "Late lunch: bún / cơm / bánh mì for a few dollars, or a Western bowl if you need a treat.",
          "Golden-hour beach loop again — this is when Da Nang feels most “why we live here.”",
        ],
        tip: "For Zoom-heavy days, do the beach first and protect a quiet apartment desk after.",
        href: "/areas/DN-B",
        linkLabel: "Beach-north neighbourhood guide",
      },
      {
        type: "tour",
        title: "Son Tra scooter loop: viewpoints and quieter roads",
        tagline: "Views, quieter roads, and a reset when the city feels loud.",
        image: {
          src: "/danang-hero-bg.jpg",
          alt: "Da Nang coastline and hills at golden hour",
        },
        duration: "2–4 hours",
        cost: "~$5–15 (mostly fuel if you already have a bike)",
        steps: [
          "Start mid-morning or late afternoon — midday heat on the peninsula is real.",
          "Ride the Son Tra loop for viewpoints; keep snacks sealed (monkeys are opportunistic).",
          "Stop for a cold drink with a view; don’t rush every overlook.",
          "Drop back toward the beach corridor for a swim or seafood dinner.",
        ],
        tip: "If you’re new to Vietnamese traffic, go with a friend first or take Grab up and walk short stretches.",
        href: "/moving-guide/activities",
        linkLabel: "More outdoor ideas in the activity registry",
      },
      {
        type: "tour",
        title: "Hội An day trip: lantern streets, food and a slower pace",
        tagline: "Lantern streets, slower pace, excellent food — still home for dinner if you want.",
        image: {
          src: "/hoi-an-ancient-town.jpg",
          alt: "Yellow riverside buildings in Hội An Ancient Town",
          credit: "Photo: Steffen Schmitz / Wikimedia Commons (CC BY-SA 4.0)",
        },
        duration: "Full day (or overnight)",
        cost: "~$25–60 pp depending on transport + meals",
        steps: [
          "Leave Da Nang mid-morning by Grab, bus, or private driver (~45 minutes).",
          "Wander the old town before peak lantern crowds — coffee, tailors, river paths.",
          "Long lunch: cao lầu, white rose dumplings, or a riverside seafood spot.",
          "Stay for lantern hour if you like atmosphere, or head back before the latest traffic.",
          "Optional overnight if you want a slower weekend without rushing the light.",
        ],
        tip: "Weekdays are calmer than weekends; bring a light layer for evening river breezes.",
        href: "/moving-guide/activities",
        linkLabel: "See day-trip entries in the registry",
      },
      {
        type: "tour",
        title: "City evening: the Han River and Dragon Bridge",
        tagline: "When you want urban energy instead of sand.",
        image: {
          src: "/danang-dragon-bridge.jpeg",
          alt: "Dragon Bridge in Da Nang lit at night",
        },
        duration: "Evening",
        cost: "~$10–30 pp",
        steps: [
          "Grab into Hai Chau / the Han River area before sunset.",
          "Walk the riverfront, people-watch, and snack your way through street stalls.",
          "Catch the Dragon Bridge fire and water show: normally Friday, Saturday and Sunday at 9 pm, for about 15 minutes. Extra nights are added on some public holidays.",
          "Dinner nearby — from plastic-stool local to nicer riverside.",
          "Easy Grab home; no need to drive if you’ve been celebrating.",
        ],
        tip: "Pair this with a quieter beach base so you get both rhythms in one week.",
        href: "/areas/DN-C",
        linkLabel: "Hai Chau neighbourhood guide",
      },
      {
        type: "tour",
        title: "Market morning and home cooking: a low-cost way to settle in",
        tagline: "The cheapest, most local way to feel settled.",
        image: {
          src: "/danang-market-morning.jpg",
          alt: "Fresh leafy greens at a Vietnamese morning market stall",
          credit: "Photo: Takeaway / Wikimedia Commons (CC BY-SA 3.0)",
        },
        duration: "2–3 hours",
        cost: "~$5–15 for a solid haul",
        steps: [
          "Go early — markets are cooler and the good herbs go first.",
          "Point, smile, and learn a few numbers; scales and small bags appear quickly.",
          "Grab fruit, greens, eggs, tofu, and something ready-to-eat for breakfast.",
          "Home for coffee and a simple cook — this is how monthly costs stay low.",
        ],
        tip: "Keep a small stash of imported comfort items from the supermarket; don’t try to replace everything on day one.",
        href: "/moving-guide/cost-of-living",
        linkLabel: "See grocery & food price examples",
      },
      {
        type: "prices",
        title: "Typical everyday prices in Da Nang",
        rows: [
          { item: "Market fruit / veg haul", price: "$3–8" },
          { item: "Street dinner for one", price: "$2–4" },
          { item: "Gym drop-in or day", price: "$3–8" },
          { item: "Surf lesson", price: "$20–40" },
          { item: "Yoga drop-in", price: "$8–15" },
          { item: "Haircut (local → expat salon)", price: "$5–20+" },
          { item: "Massage (60–90 min)", price: "$8–25" },
        ],
        footnote: "Ballpark US-dollar figures for planning, not quotes; prices vary by place and season. More activity ideas with prices live in the activity registry.",
      },
      {
        type: "list",
        title: "Settling in: transport, cash and home essentials",
        items: [
          "Grab and Google Maps cover most trips; a rented motorbike unlocks the real city.",
          "ATMs and cards are widely usable — still keep some cash for markets and small vendors.",
          "Delivery apps handle food and groceries in denser neighbourhoods.",
          "Build a small home kit early: adapters, mosquito plan, laundry routine, water delivery.",
          "Ask your landlord who handles temporary residence registration when you move in.",
        ],
      },
      {
        type: "tips",
        title: "Choose the apartment by your routine",
        items: [
          "Beach walks non-negotiable? Optimise for that — not the loudest café street.",
          "Late international calls? Prioritise quiet and reliable fibre.",
          "Family / longer stay? Look earlier at space, elevators, and quieter southern or inland streets.",
          "We shortlist homes around how you want weeks to feel — not just a rent number.",
        ],
      },
      {
        type: "paragraph",
        title: "Keep exploring",
        text: "The activity registry is where we keep adding surf, wellness, food, and day-trip options with ballpark prices. Pair it with neighbourhood guides when you’re choosing where to live.",
        href: "/moving-guide/activities",
        linkLabel: "Open the activity registry",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Which area of Da Nang suits daily life as an expat?",
            answer:
              "It depends on your routine. An Thuong and My An put cafés, coworking and the beach within walking distance. Son Tra (Phuoc My) is calmer and beach-first. Hai Chau is the city centre by the Han River. Our neighbourhood guide compares them with current asking rents.",
          },
          {
            question: "Is An Thuong or Son Tra better for everyday living?",
            answer:
              "Choose An Thuong for a social, walkable area with many international cafés and restaurants. Choose Son Tra for quieter streets and easy beach mornings. In both, visit the exact street in the evening before you sign, because noise changes from block to block.",
          },
          {
            question: "City centre or beachside for remote work?",
            answer:
              "Beachside My An and An Thuong have more cafés and coworking aimed at foreigners. Hai Chau has city services, offices and local food, and is a short Grab ride from the sand. For calls, the apartment’s own fibre line and a quiet room matter more than the district.",
          },
          {
            question: "Do I need a motorbike in Da Nang?",
            answer:
              "No, if you live near what you use most: Grab covers most trips. A motorbike helps in the southern areas and for day trips. To ride legally you need a motorbike licence from home with an international permit issued under the 1968 convention, or a Vietnamese licence. Permits from the US, Canada, Australia and New Zealand follow the 1949 convention and aren’t valid here. Check that your insurance covers riding too.",
          },
        ],
      },
    ],
  },
  {
    slug: "rent-apartment-as-foreigner",
    heroImage: { src: "/guides/rent-apartment-as-foreigner.jpg", alt: "Da Nang apartment towers and city streets from above", position: "50% 50%" },
    showListings: true,
    title: "How to rent an apartment in Da Nang as a foreigner ({year})",
    hubLabel: "Renting as a foreigner",
    summary:
      "A step-by-step route from “I’m moving” to keys in hand — budget, visa, viewing, lease, deposit, and registration.",
    description:
      "Step-by-step guide to renting an apartment in Da Nang as a foreigner: budget, visa basics, finding a place, viewing, lease, deposit, and temporary residence registration.",
    published: "2026-12-06",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "Renting in Da Nang is straightforward once you know the order of steps. Foreigners rent here every day, and most problems come from skipping a check, not from the process itself. This is a practical walkthrough — rules and prices change, so confirm anything that affects your money or your visa with an official source or a local professional.",
      },
      {
        type: "list",
        variant: "steps",
        title: "The route in nine steps",
        items: [
          "Decide how long you’re staying and your monthly budget — rent plus utilities, internet, and transport.",
          "Check your visa or exemption covers the stay you’re planning (see the visa guide).",
          "Pick an area that fits how you want to live — beach, café district, city centre, or quieter south.",
          "Shortlist three to five apartments and ask each owner or agent the same questions.",
          "View in person, or on a live video call if you’re still abroad — never rely on photos alone.",
          "Confirm the person you’re dealing with really controls the apartment.",
          "Read the lease line by line, agree changes in writing, and sign.",
          "Pay the deposit and first rent only to the named party on the lease, and get a receipt.",
          "On move-in day: record the condition, take meter readings, and make sure your temporary residence registration is done.",
        ],
      },
      {
        type: "paragraph",
        title: "1. Set your length of stay and budget",
        text: "Owners price differently for a one-month stay than for a year, and many want a minimum lease. Know your range before you start so you can say no quickly. Remember rent is only part of the monthly picture — electricity for air-conditioning, internet, and getting around add up.",
        href: "/moving-guide/cost-of-living",
        linkLabel: "See example monthly costs",
      },
      {
        type: "paragraph",
        title: "2. Sort your visa position early",
        text: "Your visa or exemption length shapes how long a lease makes sense. A lease can run longer than your permitted stay, but you then need a plan for extending or leaving, and an owner may ask what happens if you have to go. Check the official sources rather than relying on forum posts.",
        href: "/moving-guide/visas",
        linkLabel: "Read the visa & staying legally guide",
      },
      {
        type: "paragraph",
        title: "3. Choose an area before you browse",
        text: "Browsing without an area in mind leads to scrolling forever. A few kilometres change noise, beach access, and café density. Decide what matters most — walkability, quiet, sea, space — then search that area first.",
        href: "/moving-guide/neighbourhoods",
        linkLabel: "Compare the main areas",
      },
      {
        type: "paragraph",
        title: "4. Shortlist and ask the same questions",
        text: "For each place, ask: monthly rent and what currency it’s paid in, deposit amount, minimum lease, whether utilities are billed at cost or a fixed rate, what furniture and appliances are included, and whether the owner can register your temporary residence. Putting answers side by side makes the best option obvious. Our listings show these when the post states them.",
        href: "/apartments",
        linkLabel: "Browse apartments",
      },
      {
        type: "paragraph",
        title: "5. View it — in person or live on video",
        text: "Photos are curated. If you can’t visit, ask for a live video walk-through at the time you pick, and ask to see the water, the air-conditioning, the view from the window, and the street outside. Use the viewing checklist when you go.",
        href: "/moving-guide/apartment-viewing-checklist",
        linkLabel: "Open the viewing checklist",
      },
      {
        type: "paragraph",
        title: "6. Check who you’re dealing with",
        text: "Before money moves, confirm the person signing is the owner or has written authority to act for them, and that the name on the lease matches the name on the bank account you’ll pay. Rental scams in Da Nang usually involve a fake owner or a payment sent too early.",
        href: "/avoid-scams",
        linkLabel: "Read how to avoid scams",
      },
      {
        type: "paragraph",
        title: "7. Read and sign the lease",
        text: "Insist on a written lease you understand — ideally with an English version — and check term, rent, deposit and refund terms, who pays for repairs, and how either side can end it early.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "See what to check in a lease",
      },
      {
        type: "paragraph",
        title: "8. Pay safely",
        text: "Pay the deposit and first rent only after you’ve seen the place and signed, only to the party named on the lease, and keep a receipt or bank transfer record. Be wary of anyone who asks for a “holding” payment before you’ve viewed the apartment or seen proof of ownership.",
      },
      {
        type: "paragraph",
        title: "9. Move in properly",
        text: "On day one, photograph the apartment’s condition with the owner or agent, note meter readings, test everything, and agree the handover in writing. Foreign residents are normally expected to be registered at their address; confirm the owner will handle or support your temporary residence registration, since that affects your paperwork and can matter at renewal.",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Can I rent an apartment in Da Nang before I arrive?",
            answer:
              "Yes, many people do. The safest way is a live video viewing, a lease you’ve read in full, and paying only the named party after you’ve seen proof the person controls the apartment. If you’re unsure, book a short stay first and finalise a longer rental once you’re on the ground.",
          },
          {
            question: "Do I need a particular visa to sign a lease?",
            answer:
              "A lease doesn’t replace your visa. Owners usually ask for your passport and may ask about your permitted stay. The length of your lease and the length of your permitted stay are separate things, so plan for both.",
          },
          {
            question: "How much deposit should I expect to pay?",
            answer:
              "It varies by owner and apartment. A deposit of roughly one to two months’ rent is common, but it’s negotiable and should be written into the lease along with when and how it’s refunded. Our listings show the deposit when the post states it.",
          },
          {
            question: "Is there a minimum lease length?",
            answer:
              "Many owners prefer six months or more, while some accept shorter stays at a higher monthly price. Our listings show the minimum lease when the post states one; if it’s missing, ask the agent.",
          },
          {
            question: "Who pays the agent’s fee?",
            answer:
              "It depends on the agent and the arrangement, so ask before you view. If the post names a fee, our listing shows it.",
          },
        ],
      },
      {
        type: "tips",
        title: "Next step",
        items: [
          "Tell us your budget, dates, and what you want weeks in Da Nang to feel like — we’ll shortlist places.",
          "Compare areas first if you’re not sure where to base yourself.",
        ],
      },
    ],
  },
  {
    slug: "where-to-find-rentals",
    heroImage: { src: "/guides/where-to-find-rentals.jpg", alt: "A busy Da Nang street with shops and motorbikes", position: "50% 50%" },
    showListings: true,
    title: "Finding a rental in Da Nang in {year}: six ways to search and what each is good for",
    hubLabel: "Where to find rentals",
    summary:
      "Facebook groups, Vietnamese portals, English listing sites, local agents, and walking the streets — what each is good for.",
    description:
      "Where to find a long-term rental in Da Nang: Facebook groups, Vietnamese portals, English-language listing sites, agents, and walking neighbourhoods — pros, cons, and rules for each.",
    published: "2026-12-06",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "There isn’t one place that lists every apartment in Da Nang. Each channel trades choice against convenience and safety, so it helps to combine two or three. Here’s what each is good for and what to watch out for.",
      },
      {
        type: "list",
        title: "Which route suits how long you’re staying",
        items: [
          "Under a month: serviced apartments and short-stay platforms. You pay more per night, but the place is ready, bills are included, and you can view long-term options in person.",
          "One to five months: serviced apartments, agents who handle short leases, and short-stay hosts who take monthly bookings. Expect a higher monthly price than a year-long lease, and ask for the monthly rate directly.",
          "Six months or more: owners and local agents, found through agents, Facebook groups, Vietnamese portals or “cho thuê” signs. This is where the best monthly prices are, and where checking the owner matters most.",
        ],
      },
      {
        type: "paragraph",
        title: "Option 1: Start with a short stay",
        text: "If you’re new to Da Nang, a week or two in a serviced apartment or short-term rental lets you view places in person and avoid committing blind. It costs more per night, but it can save you from a bad long-term choice.",
      },
      {
        type: "paragraph",
        title: "Option 2: Listing sites built for foreign renters",
        text: "Sites and agencies built for foreign renters make comparison easy: English descriptions, clear terms, and help with paperwork. Prices can include a service margin, so compare against what you see elsewhere. Look for sites that show the deposit, minimum lease and agency fee up front, and say plainly how listings are sourced and whether availability has been checked. Our own site, Da Nang Expat Rentals, belongs here: homes come from local agents and owners, including their public Facebook posts, and we check with the agent when you ask about one. It is free for renters.",
        href: "/apartments",
        linkLabel: "Browse our apartments",
      },
      {
        type: "paragraph",
        title: "Option 3: Work with a local agent",
        text: "A good agent saves time, negotiates, and handles the paperwork and translation. Ask upfront who pays the commission, whether you’re bound to them, and whether they’re showing you only their own listings. Be wary of any agent who asks for payment before you’ve viewed anything.",
      },
      {
        type: "paragraph",
        title: "Option 4: Facebook groups",
        text: "Large expat and housing groups are where many owners and agents post first. You get fresh listings and fast replies, and you can ask the group for opinions. The downsides are duplicate posts, listings that are already rented, and a higher chance of fake accounts. Treat every post as unverified until you’ve seen the place and checked the owner.",
      },
      {
        type: "paragraph",
        title: "Option 5: Vietnamese property portals",
        text: "Local listing sites carry the biggest inventory and often the most competitive prices, but they’re mostly in Vietnamese and aimed at local renters. A translation tool helps. Expect to message in simple, clear sentences, and expect some listings to be owner-only or to require a Vietnamese phone number.",
      },
      {
        type: "paragraph",
        title: "Option 6: Walk the neighbourhood",
        text: "Once you’ve picked a neighbourhood, walk it. Many owners put up “cho thuê” (for rent) signs with a phone number, and these can be the best-value options. It’s slow, and you’ll need translation help, but it’s a good way to see what a street is really like.",
      },
      {
        type: "paragraph",
        title: "A matching service or searching yourself?",
        text: "Searching yourself gives you the most choice and costs nothing but time: you sort duplicates, chase replies, translate, and check every owner on your own. A matching service does the first round for you. Ours is free for renters: you tell us your budget, dates and must-haves, we email you homes to start with, ask the agents if the ones you like are still free, and put you in touch. Listings on our site come from public posts by agents and owners and come off automatically 30 days after they were last posted or confirmed. Whichever route you take, the last two checks are yours: view the place, and match the owner’s documents to the lease before you pay.",
        href: "/how-it-works",
        linkLabel: "See how matching works",
      },
      {
        type: "list",
        title: "Questions to ask an agent or matching service",
        items: [
          "Where do your listings come from, and when was this one last confirmed as free?",
          "Do you act for the owner, and can I see the owner’s written authority?",
          "What do you charge me, when do I pay it, and is it on top of the rent?",
          "Can you arrange a viewing, or a live video call if I’m still abroad?",
          "Is the home furnished, and can you send the list of what stays?",
          "Who will be named on the lease, and whose bank account do I pay?",
          "Who is my contact after I move in?",
        ],
      },
      {
        type: "links",
        title: "Furnished homes by budget and stay",
        items: [
          { label: "Furnished studios", href: "/apartments?bedrooms=studio&furnished=1", external: false },
          { label: "Furnished one-bedrooms", href: "/apartments?bedrooms=1&furnished=1", external: false },
          { label: "Furnished homes under $600 a month", href: "/apartments?furnished=1&max_price=600", external: false },
          { label: "Furnished homes that accept three months or less", href: "/apartments?furnished=1&max_lease_months=3", external: false },
          { label: "Serviced apartment or standard rental?", href: "/moving-guide/serviced-apartment-or-standard-rental", external: false },
        ],
      },
      {
        type: "list",
        title: "Before you pay, however you searched",
        items: [
          "See the apartment in person or on a live video call before you pay anything.",
          "Never pay a “hold” or booking fee before you’ve viewed and signed.",
          "Pay only the party named on the lease, and check the name on the bank account matches.",
          "Ask to see proof the person controls the apartment, such as the ownership paperwork or a written authority from the owner.",
          "Confirm the apartment can be registered for your temporary residence.",
          "A “cho thuê” sign or a post with photos doesn’t prove the person can rent the place out. Check documents, not appearances.",
          "Get the rent, deposit, refund deadline and utility prices in a written lease you can read before you sign.",
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "What’s the best way to find an apartment in Da Nang?",
            answer:
              "Combining channels works best: a listing site, agent or matching service for a clear shortlist, plus a Facebook group or local portal to check prices. Whichever you use, view before you pay.",
          },
          {
            question: "Where can I find a monthly rental in Da Nang?",
            answer:
              "For one to five months, look at serviced apartments, agents who handle short leases, and short-stay hosts who accept monthly bookings. Ask for the monthly price directly, because it is usually well below the nightly rate times thirty but above a year-long lease.",
          },
          {
            question: "Is there a scam-free rental website in Da Nang?",
            answer:
              "No website can guarantee that. What protects you is the same on every platform: view the apartment, check the owner’s ID against the ownership papers or a written authority, pay only the party named on a signed lease, and never pay a holding fee before viewing.",
          },
          {
            question: "Are Facebook groups safe for finding a rental?",
            answer:
              "They’re useful, but not verified. Fake accounts and already-rented listings are common, so confirm the owner and the apartment before sending money.",
          },
          {
            question: "Do I need an agent?",
            answer:
              "No, but an agent can help with language, viewings, and paperwork. Ask who pays the fee and how it’s calculated before you start.",
          },
          {
            question: "Who can arrange apartment viewings for me in Da Nang?",
            answer:
              "The agent or owner shows you the home. If you find it on Da Nang Expat Rentals, we ask the agent for a viewing, in person or by live video, and it’s free for renters. At the viewing, check the owner’s papers yourself before you pay anything.",
          },
          {
            question: "Can I find a rental without speaking Vietnamese?",
            answer:
              "Yes. English-language listings and agents are widely available, and translation tools help with portals and owners. Keep messages short and confirm key details in writing.",
          },
        ],
      },
      {
        type: "tips",
        title: "Next step",
        items: [
          "Start with the neighbourhood that suits your life, then look at what’s available there.",
          "Tell us your budget and dates and we’ll send a shortlist of places.",
        ],
      },
    ],
  },
  {
    slug: "lease-and-deposit",
    heroImage: { src: "/guides/lease-and-deposit.jpg", alt: "Da Nang city lights at night", position: "50% 50%" },
    showListings: true,
    title: "Reading your Da Nang lease: what to check before you sign and pay",
    hubLabel: "Lease & deposit",
    summary:
      "The terms that matter in a Da Nang lease — parties, rent, deposit, utilities, repairs, and ending early.",
    description:
      "What to check in a Da Nang apartment lease before you sign: owner and parties, rent and currency, deposit and refund, utilities, repairs, early termination, and handover.",
    published: "2026-12-06",
    updated: "2026-12-30",
    blocks: [
      {
        type: "intro",
        text: "A lease is where most rental disputes are won or lost. Almost everything that goes wrong later — a withheld deposit, a surprise bill, an argument about repairs — can be avoided by agreeing it clearly on paper first. This is a practical checklist, not legal advice. If the amounts are large or something looks unusual, get the contract reviewed by a local professional.",
      },
      {
        type: "list",
        title: "Who is signing",
        items: [
          "The landlord’s full name should match the owner or the person with written authority to rent the apartment.",
          "Your name should match your passport.",
          "If someone is signing for the owner, ask to see the written authority.",
          "The bank account you pay into should be in the same name as the landlord on the lease.",
        ],
      },
      {
        type: "list",
        title: "Documents to ask the landlord for",
        items: [
          "The owner’s ID card (CCCD) or passport.",
          "The ownership certificate for the apartment (giấy chứng nhận, often called the “sổ hồng” or “sổ đỏ”). In some newer buildings certificates haven’t been issued yet; then ask for the owner’s purchase contract with the developer.",
          "If anyone other than the owner signs — an agent, a relative, a manager — a written authorisation (giấy ủy quyền) from the owner.",
          "If the person is renting the place to you from their own tenancy (a sublet), the owner’s written consent to sublet.",
          "Then compare: the name on the ID, the certificate, the lease and the bank account should all line up.",
        ],
      },
      {
        type: "paragraph",
        title: "What the landlord is normally responsible for",
        text: "As a general rule under Vietnamese law, a landlord must hand over the home in the condition agreed, carry out major repairs that aren’t caused by the tenant, and let you use it undisturbed for the lease term (Civil Code 2015, rules on leasing property). A housing lease should be in writing; it doesn’t have to be notarised unless the parties choose to (Housing Law No. 27/2023/QH15). The accommodation provider — normally the landlord — must declare a foreign guest’s temporary residence with the local police, within 12 hours of arrival (24 hours in remote areas) under the law on foreigners’ entry, exit and residence (No. 47/2014/QH13, as amended). Landlords also declare and pay tax on rental income themselves. Rules change and details depend on the property, so treat this as a starting point and check the current text or ask a local lawyer for anything that matters.",
        href: "/moving-guide/temporary-residence-registration",
        linkLabel: "Read the residence registration guide",
      },
      {
        type: "list",
        title: "What a written lease must contain",
        items: [
          "The names and addresses of both sides.",
          "A description of the home.",
          "The rent, when it’s due and how it’s paid.",
          "The handover date and the length of the lease.",
          "What each side must do and may do, and anything else you’ve agreed, such as the deposit.",
          "The date the lease takes effect, the date it’s signed, and both signatures with full names.",
          "This is our summary of Article 163 of the Housing Law (No. 27/2023/QH15). Compare your lease with it line by line, and ask for anything missing to be added before you sign.",
        ],
      },
      {
        type: "compare",
        title: "When the law lets either side end a lease early",
        columns: ["The landlord may end it if", "You may end it if"],
        rows: [
          { label: "Money", cells: ["You haven’t paid the agreed rent in full for three months or more, without a reason the lease allows", "The rent goes up unreasonably, or without the notice the lease promises"] },
          { label: "The home", cells: ["You alter it or knock parts down without permission, or use it for something not agreed", "The landlord doesn’t repair serious damage"] },
          { label: "Other people", cells: ["You sublet or lend it without consent, or keep disturbing the neighbours after three written records", "Someone else’s rights limit your use of the home"] },
          { label: "Notice", cells: ["At least 30 days, unless the lease says otherwise", "At least 30 days, unless the lease says otherwise"] },
        ],
      },
      {
        type: "paragraph",
        title: "Leaving for your own reasons needs its own clause",
        text: "The table sums up Article 172 of the Housing Law. A new job, a visa that ends or a change of mind isn’t on the list, so the law alone doesn’t give you a way out. Ask for a clause that lets you leave with a fixed notice and says what happens to the deposit. The same article says that during the agreed term a landlord can’t simply take the home back outside the listed cases. For a dispute or a large sum, ask a local lawyer how this applies to your lease.",
      },
      {
        type: "list",
        title: "What you’ll usually be asked for",
        items: [
          "Your passport, with a visa, exemption or residence card covering at least the start of the lease. The landlord needs it to register your address.",
          "For a long lease, some owners ask how long your visa runs or what happens if you have to leave early. Agree an early-exit clause rather than relying on a promise.",
          "If you plan to apply for a work permit or temporary residence card, ask early whether the owner will provide the lease and registration paperwork those applications need.",
          "Requirements depend on your visa type and how long you stay, so check what applies to you with the immigration office or a licensed agent.",
        ],
      },
      {
        type: "list",
        title: "Money terms to write down",
        items: [
          "Monthly rent, the currency it’s paid in, and the exchange rate if it’s tied to another currency.",
          "How often rent is paid (monthly, quarterly) and on which date.",
          "Deposit amount, where it’s held, and exactly when and how it’s refunded.",
          "Any agency or admin fee, and who pays it.",
          "Whether rent can rise during the lease, and by how much.",
        ],
      },
      {
        type: "list",
        title: "Utilities and what’s included",
        items: [
          "How electricity, water, and internet are billed — at the supplier’s rate or at a fixed or marked-up rate.",
          "Who sets up and pays building service charges or parking fees.",
          "An inventory of furniture and appliances, with condition noted.",
          "Whether cleaning, a washing machine, or an internet contract are included.",
        ],
      },
      {
        type: "list",
        title: "Repairs, rules, and ending the lease",
        items: [
          "Who pays for repairs and how quickly the owner will respond.",
          "Rules on guests, pets, and subletting.",
          "The notice period for either side to end the lease and any penalty for leaving early.",
          "What happens if the apartment becomes unusable, for example after storm damage.",
        ],
      },
      {
        type: "paragraph",
        title: "Residence registration",
        text: "Foreigners are normally expected to have a registered address. Ask who will handle your temporary residence registration and confirm the apartment can actually be registered. This matters for your paperwork and can come up when you extend your stay.",
        href: "/moving-guide/visas",
        linkLabel: "Read the visa & registration guide",
      },
      {
        type: "paragraph",
        title: "Handover and getting your deposit back",
        text: "At move-in, walk through the apartment with the owner or agent, photograph everything, and note meter readings in a signed handover record. At the end of the lease, repeat the walk-through, return all keys, and keep proof of the date. The clearer the move-in record, the easier it is to get your deposit back without a dispute.",
      },
      {
        type: "tips",
        title: "Before you sign",
        items: [
          "Ask for an English version, or have the Vietnamese text translated and checked.",
          "Don’t sign a blank or partly blank document.",
          "Keep a copy of the signed lease, the handover record, and every payment receipt.",
          "If something was promised verbally, get it into the lease.",
        ],
      },
      {
        type: "links",
        title: "Sources",
        items: [
          {
            label: "Housing Law 27/2023/QH15, Article 163 (in Vietnamese)",
            href: "https://hethongphapluat.com/luat-nha-o-2023/dieu-163",
            note: "What a housing contract must contain; read 30 December 2026",
            external: true,
          },
          {
            label: "Housing Law 27/2023/QH15, Article 172 (in Vietnamese)",
            href: "https://hethongphapluat.com/luat-nha-o-2023/dieu-172",
            note: "Ending a lease early; read 30 December 2026",
            external: true,
          },
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "How do I make sure a rental contract in Vietnam protects me as a foreign renter?",
            answer:
              "Get it in writing, signed by the owner or someone with the owner’s written authority, with the details Article 163 of the Housing Law asks for: both names and addresses, the home, the rent and payment dates, the term, each side’s duties, and the signatures. Add the deposit refund date and an early-exit clause. Have the Vietnamese text translated before you sign, and ask a local lawyer if the sum is large.",
          },
          {
            question: "What are the typical lease terms for an apartment in Da Nang?",
            answer:
              "Many owners prefer six or twelve months, and some accept three. A deposit of one to two months’ rent is common. Rent is paid monthly or every few months, and electricity is usually on top. None of this is fixed, so ask each owner and write the answers into the lease.",
          },
          {
            question: "How much deposit is normal in Da Nang?",
            answer:
              "It varies by owner and apartment, with one to two months’ rent being common. Whatever you agree, put the amount and refund terms in the lease.",
          },
          {
            question: "Can I pay my rent in US dollars?",
            answer:
              "Some owners quote in dollars, others in dong. The lease should state which currency you pay in and, if relevant, how any exchange rate is set.",
          },
          {
            question: "What if the owner won’t return my deposit?",
            answer:
              "Start by pointing to the lease and your move-in and move-out records. A clear handover document makes disputes much easier to settle, so keep your photos and receipts.",
          },
          {
            question: "Should I get the lease checked?",
            answer:
              "For a long lease or a high rent, yes. A local professional can confirm the terms match what you were told and that the owner can legally rent the property.",
          },
          {
            question: "Is the landlord responsible for registering my temporary residence?",
            answer:
              "Normally, yes: the person providing your accommodation declares it with the local police, within 12 hours of your arrival. In practice, confirm before you sign who will do it, write it into the lease, and keep a copy of the confirmation.",
          },
          {
            question: "Does a rental lease in Vietnam need to be notarised?",
            answer:
              "A housing lease should be written, but notarisation isn’t required unless both sides want it (Housing Law No. 27/2023/QH15). Some people notarise long or high-value leases for extra certainty.",
          },
        ],
      },
    ],
  },
  {
    slug: "apartment-viewing-checklist",
    heroImage: { src: "/guides/apartment-viewing-checklist.jpg", alt: "Da Nang city and the Son Tra Peninsula", position: "50% 50%" },
    showListings: true,
    title: "Viewing an apartment in Da Nang: what to test, smell, and ask",
    hubLabel: "Viewing checklist",
    summary:
      "A thirty-minute checklist for viewings — water, wifi, noise, damp, storm readiness, and what to ask.",
    description:
      "Apartment viewing checklist for Da Nang: what to test in thirty minutes, including water pressure, air-conditioning, wifi, noise, damp, and storm and flood readiness.",
    published: "2026-12-06",
    updated: "2026-12-06",
    blocks: [
      {
        type: "intro",
        text: "A viewing is your one chance to catch problems before you’re paying for them. Da Nang’s climate — humidity, heavy rain, and the occasional typhoon — makes a few checks especially worthwhile. Allow thirty minutes and work through this list, ideally visiting at a time of day that matches how you’ll live there.",
      },
      {
        type: "list",
        title: "Water and power",
        items: [
          "Run the shower and taps: check pressure and how long hot water takes.",
          "Flush the toilet and check drainage in the shower and kitchen.",
          "Test every light, socket, and the air-conditioning in each room.",
          "Ask where the electricity meter is and how electricity is billed.",
        ],
      },
      {
        type: "list",
        title: "Internet and signal",
        items: [
          "Ask which internet provider serves the building and what speed is included.",
          "Run a speed test on the wifi if it’s already installed.",
          "Check your phone signal in the bedroom and living area.",
        ],
      },
      {
        type: "list",
        title: "Noise, light, and neighbours",
        items: [
          "Stand quietly and listen: traffic, karaoke, construction, bars.",
          "Ask what the street sounds like at night and early morning.",
          "Check how much natural light each room gets and which way the windows face.",
          "Note the state of the corridor, stairs, and lift.",
        ],
      },
      {
        type: "list",
        title: "Damp, smells, and storm readiness",
        items: [
          "Look for mould or water marks on ceilings, walls, and behind furniture.",
          "Smell cupboards and bathrooms for damp.",
          "Ask how the building handles heavy rain and typhoons: drainage, flooding history, and whether windows and balcony doors close properly.",
          "On a ground or lower floor, ask specifically about flooding.",
        ],
      },
      {
        type: "list",
        title: "Safety and building",
        items: [
          "Check door locks, window locks, and how many keys you’ll get.",
          "Look at fire exits and whether the building has security or a key-card entry.",
          "Ask about motorbike or car parking, and whether it’s included.",
          "Check the washing machine, fridge, and kitchen appliances actually work.",
        ],
      },
      {
        type: "list",
        title: "Questions to ask the owner or agent",
        items: [
          "Who owns the apartment, and can I see proof or written authority?",
          "Can my temporary residence be registered here?",
          "What is the deposit, minimum lease, and notice period?",
          "How are utilities billed, and what’s the average monthly bill?",
          "How quickly are repairs handled, and who do I call?",
        ],
      },
      {
        type: "tips",
        title: "Good habits",
        items: [
          "Photograph or video anything that looks damaged and send it to the owner before signing.",
          "View at the time of day you’ll actually be there — evenings on a café street feel different from a quiet morning.",
          "Don’t pay anything on the day unless you’ve checked ownership and agreed the lease terms.",
        ],
        },
      {
        type: "paragraph",
        title: "Next step",
        text: "Once you’ve found a place you like, read the lease checklist before signing, and check the scams guide if anything feels rushed.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "Open the lease & deposit guide",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "How long should an apartment viewing take?",
            answer:
              "Around thirty minutes for a careful check. Rushing is a warning sign — a good owner or agent will let you test things properly.",
          },
          {
            question: "Can I view an apartment on video instead of in person?",
            answer:
              "Yes, if you can’t visit. Ask for a live video call, not a recording, and ask the person to show water, air-conditioning, windows, and the street outside.",
          },
          {
            question: "What should I check during typhoon season?",
            answer:
              "Look for water marks, leaks, drainage, and whether windows and balcony doors close tightly. Ask about flooding history, especially on lower floors.",
          },
        ],
      },
    ],
  },
  {
    slug: "temporary-residence-registration",
    heroImage: { src: "/guides/temporary-residence-registration.jpg", alt: "The Han River Bridge in Da Nang", position: "50% 50%" },
    title: "Registering your address in Da Nang (tạm trú) as a foreign renter",
    hubLabel: "Residence registration",
    summary:
      "Why your address has to be registered, who normally does it, and what to ask your landlord before you sign.",
    description:
      "Temporary residence registration (tạm trú) for foreigners renting in Da Nang: why it matters, who handles it, what to ask your landlord, and how it connects to visas and residence cards.",
    published: "2026-12-06",
    updated: "2026-12-22",
    blocks: [
      {
        type: "intro",
        text: "Vietnam expects foreigners to be registered at the address where they’re staying. For hotel guests the hotel handles it. For renters it falls to the landlord or the person managing the apartment, and it’s easy to forget — until a visa extension or residence application asks for proof. This guide explains the idea in plain terms. Procedures and deadlines are set by the authorities and change, so confirm details with the local police or immigration office, or a licensed agent.",
      },
      {
        type: "list",
        title: "The short version",
        items: [
          "Foreigners staying in Vietnam are expected to be registered at their address, short stay or long.",
          "The accommodation provider — your landlord, building management, or a hotel — normally files the declaration.",
          "Keep a copy of the confirmation. You may need it for visa extensions and residence card applications.",
          "Choose an apartment whose owner is willing and able to register you, and say so in the lease.",
        ],
      },
      {
        type: "paragraph",
        title: "Why it matters for renters",
        text: "Registration puts your address on record with the police. If it isn’t done, the accommodation provider can be fined: 3 to 5 million ₫ for one to three undeclared foreigners, under Decree 282/2025/NĐ-CP, in force since 15 December 2025. It can also complicate extending your visa or applying for a temporary residence card later. It’s also a sign you’re dealing with an owner who follows the rules — some flats can’t be registered at all, for example because of how the building is classified.",
      },
      {
        type: "list",
        variant: "steps",
        title: "How the declaration works, step by step",
        items: [
          "Before you move in, you show your passport (or other valid travel document) and your visa, exemption or residence card.",
          "The owner, or someone the owner has authorised, enters your details in the Ministry of Public Security’s online system or files with the ward or commune police. Online filings are received around the clock.",
          "It has to be done within 12 hours of your arrival, or 24 hours in remote areas.",
          "Ask for a copy or screenshot of the confirmation and keep it with your lease.",
          "If the owner has handed this job to an agent or manager, ask to see that written down. Circular 87/2026/TT-BCA covers rented houses and apartments, and the police advise naming the person responsible in the lease, the management contract or a written authorisation.",
        ],
      },
      {
        type: "list",
        title: "What to check about the owner and the lease at the same time",
        items: [
          "Owner’s ID card or passport, and the ownership certificate for the apartment. The names should match each other and the lease.",
          "A written authorisation if an agent, relative or manager signs for the owner.",
          "A clause in the lease saying who declares your residence, by when, and that you get the confirmation.",
          "The deposit amount, refund deadline and how electricity and water are charged, so nothing is left to a verbal promise.",
          "Pay the deposit after you have seen the home and signed, to the person named on the lease.",
        ],
      },
      {
        type: "list",
        title: "Ask before you sign",
        items: [
          "Can this apartment be registered for foreigners, and have previous tenants been registered here?",
          "Who will file the declaration, and when?",
          "Will you receive a copy of the confirmation?",
          "What happens if you move out early — who cancels the registration?",
        ],
      },
      {
        type: "paragraph",
        title: "When you change address",
        text: "If you move apartments, your new landlord should register your new address. Keep your documents in order so each step lines up with your visa dates.",
        href: "/moving-guide/visas",
        linkLabel: "Read the visa & staying legally guide",
      },
      {
        type: "paragraph",
        title: "Official sources",
        text: "Rules sit in national immigration law and are applied by local police, so check current requirements on the official Vietnam public service portal or with Da Nang immigration. A licensed agent can also confirm what applies to your passport and visa type.",
        href: "https://dichvucong.gov.vn",
        linkLabel: "Vietnam National Public Service Portal",
        external: true,
      },
      {
        type: "links",
        title: "Sources for this guide",
        items: [
          {
            label: "Ministry of Public Security: residence declaration system",
            href: "https://tbltkbtt.bocongan.gov.vn",
            note: "Where owners file online (in Vietnamese)",
            external: true,
          },
          {
            label: "Vietnam Lawyers Journal on Circular 87/2026/TT-BCA",
            href: "https://lsvn.vn/cong-an-xa-se-tiep-nhan-thong-tin-24-7-khai-bao-tam-tru-truc-tuyen-cho-nguoi-nuoc-ngoai-a181466.html",
            note: "Who declares, rented apartments included, and written authorisation (in Vietnamese)",
            external: true,
          },
          {
            label: "Tuoi Tre News on fines under Decree 282/2025",
            href: "https://news.tuoitre.vn/higher-fines-for-failing-to-declare-foreigners-temporary-residence-in-vietnam-103251226154615714.htm",
            note: "Fine levels by number of undeclared foreigners",
            external: true,
          },
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "How quickly must my address be registered?",
            answer:
              "Within 12 hours of your arrival at the apartment, or 24 hours in remote areas. The person providing the accommodation files it, so agree who that is before move-in day.",
          },
          {
            question: "What do I need to give my landlord?",
            answer:
              "Your passport and the visa, exemption or residence card you entered or stay on. The landlord must check them before you stay and uses them to file the declaration.",
          },
          {
            question: "Who registers my address when I rent an apartment?",
            answer:
              "Usually the landlord or whoever manages the property. Ask who will do it before you sign, and get the confirmation in writing.",
          },
          {
            question: "Is registration the same as a residence card?",
            answer:
              "No. Registration records where you’re staying. A temporary residence card is a separate document for people who qualify, usually with a sponsor.",
          },
          {
            question: "What if my landlord won’t register me?",
            answer:
              "Treat it as a warning sign. It can cause problems with visa extensions and residence applications, so look for an apartment where registration is clearly possible.",
          },
        ],
      },
    ],
  },
  {
    slug: "temporary-residence-card",
    heroImage: { src: "/guides/temporary-residence-card.jpg", alt: "Da Nang Cathedral, the pink church in the city centre", position: "50% 50%" },
    title: "Do you need a temporary residence card (TRC) in Vietnam?",
    hubLabel: "Temporary residence card",
    summary:
      "What a TRC is, who typically qualifies, why rules have been tightening, and how it differs from a visa.",
    description:
      "Temporary residence card (TRC) in Vietnam explained for expats in Da Nang: what it is, who typically qualifies, how sponsorship works, and how it differs from a visa and address registration.",
    published: "2026-12-06",
    updated: "2026-12-06",
    blocks: [
      {
        type: "intro",
        text: "A temporary residence card (TRC) lets some foreigners stay in Vietnam for a longer period without renewing a visa so often. It isn’t available to everyone, and the rules have been reported to be getting stricter. Treat this as orientation, not advice: eligibility, fees, and procedures change, so confirm everything with an official source or a licensed agent before you plan around one.",
      },
      {
        type: "list",
        title: "Visa, registration, and TRC — three different things",
        items: [
          "A visa or exemption lets you enter and stay for a set period.",
          "Temporary residence registration records the address where you’re staying (see the registration guide).",
          "A TRC is a longer-stay residence document issued to people who qualify, usually through a sponsor.",
        ],
      },
      {
        type: "paragraph",
        title: "Who typically qualifies",
        text: "TRCs have generally been tied to a sponsor and a reason to stay: employment with a work permit or exemption, investment or running a business, or being a close family member of someone who qualifies. Remote workers and long-stay visitors without a sponsor usually don’t qualify on their own. If you’re in that group, planning around visa renewals or an e-visa is more realistic.",
      },
      {
        type: "paragraph",
        title: "What to expect from the process",
        text: "Applications usually involve a sponsor, supporting documents, and a processing period, and you’re often asked to hold a suitable visa type first. Fees depend on the card’s validity. Because the details vary by province and change over time, ask Da Nang immigration or a licensed agent what applies to your situation.",
      },
      {
        type: "paragraph",
        title: "How it relates to housing",
        text: "A long lease doesn’t give you residence rights on its own. Your lease length and your permitted stay are separate, so plan both. If you do hold or apply for a TRC, you’ll need a registered address, so make sure your landlord can register you.",
        href: "/moving-guide/temporary-residence-registration",
        linkLabel: "Read the registration guide",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Can a digital nomad get a temporary residence card?",
            answer:
              "Not usually on their own, because TRCs are typically tied to a sponsor such as an employer, investment, or family. Check the current rules for your situation with an official source or licensed agent.",
          },
          {
            question: "Does a TRC replace a visa?",
            answer:
              "It works as a longer-stay residence document for people who qualify, but eligibility and conditions apply. It’s a separate process from a tourist or e-visa.",
          },
          {
            question: "Do I need a TRC to sign a long lease?",
            answer:
              "No. You can sign a lease on a normal visa, but you should have a plan for the whole lease period. See the visa guide for the options.",
          },
        ],
      },
    ],
  },
  {
    slug: "moving-costs",
    heroImage: { src: "/guides/moving-costs.jpg", alt: "A wall of parked motorbikes in Da Nang", position: "50% 50%" },
    title: "Budgeting your first month in Da Nang ({year})",
    hubLabel: "Moving costs",
    summary:
      "A line-by-line budget for your first month — deposit, rent, setup, and daily costs — with a formula you can fill in.",
    description:
      "First-month budget for moving to Da Nang: deposit, first rent, agency fee, setup costs, utilities, transport, and daily living, with a simple formula to plan your own numbers.",
    published: "2026-12-06",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "The surprise for most newcomers isn’t the monthly rent. It’s the cash needed in the first week: deposit plus first rent, setup costs, and a buffer. Use the formula below and fill in real quotes from the places you’re considering.",
      },
      {
        type: "list",
        title: "First-month formula",
        items: [
          "Deposit (a common range is one to two months’ rent — check each listing).",
          "First month’s rent, or first quarter if the owner asks for it.",
          "Agency or admin fee, if one applies. Ask the agent before the viewing.",
          "Setup costs: internet installation, bedding, kitchen basics, a SIM or data plan.",
          "Transport: a scooter rental or Grab budget for the first weeks.",
          "Daily living: food, coffee, and getting settled.",
          "A buffer for the unexpected, such as a repair or an extra week in short-term accommodation.",
        ],
      },
      {
        type: "paragraph",
        title: "Plan for a short stay first",
        text: "If you’re arriving before you’ve secured a long-term place, budget a week or two in a serviced apartment or short-term rental. It’s more expensive per night, but it lets you view apartments in person without pressure.",
        href: "/moving-guide/where-to-find-rentals",
        linkLabel: "See where to find rentals",
      },
      {
        type: "paragraph",
        title: "Use real prices for daily life",
        text: "Our cost-of-living guide has example prices for food, coffee, transport, and activities, plus rough monthly lifestyle budgets. Add those to your rent figure for a realistic monthly total.",
        href: "/moving-guide/cost-of-living",
        linkLabel: "Open the cost of living guide",
      },
      {
        type: "paragraph",
        title: "Utilities and ongoing bills",
        text: "Electricity (especially for air-conditioning), water, and internet are the main variable costs. They differ a lot between buildings, so ask how they’re billed before you sign.",
        href: "/moving-guide/utility-bills",
        linkLabel: "Read about utility bills",
      },
      {
        type: "tips",
        title: "Cash-flow tips",
        items: [
          "Ask for the deposit and first-rent total in writing before you transfer anything.",
          "Keep a few weeks’ costs available in a form you can reach easily — transfers and cards can have limits.",
          "Don’t pay a holding fee before you’ve viewed and agreed the lease.",
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "How much deposit should I budget for?",
            answer:
              "Commonly one to two months’ rent, though it varies. Our listings show it when the post states it. It should also be written in your lease.",
          },
          {
            question: "Do I need to pay several months of rent upfront?",
            answer:
              "Some owners ask for a quarter or more, especially on longer leases. It’s negotiable. Be cautious if someone demands a large prepayment before you’ve seen the apartment.",
          },
        ],
      },
    ],
  },
  {
    slug: "da-nang-or-hoi-an",
    heroImage: { src: "/hoi-an-ancient-town.jpg", alt: "Hội An riverside old town reflected in the water", position: "50% 55%" },
    title: "Hội An or Da Nang? Choosing a base for a longer stay",
    hubLabel: "Da Nang or Hội An",
    summary:
      "City-and-beach convenience versus ancient-town charm — how the two compare for a longer stay.",
    description:
      "Da Nang vs Hội An for a long stay: lifestyle, cost, commute, flooding and weather, coworking, and who each place suits.",
    published: "2026-12-06",
    updated: "2026-12-06",
    blocks: [
      {
        type: "intro",
        text: "Hội An is about thirty kilometres south of Da Nang, roughly an hour or less by road depending on traffic. People often picture living in the old town, then discover it’s a different life from the city. Here’s how they compare for a stay of a few months or more.",
      },
      {
        type: "paragraph",
        title: "Da Nang: city, beach, and everything nearby",
        text: "Da Nang gives you more of everything — supermarkets, hospitals, coworking, gyms, international food, and the airport — with a long beach on your doorstep. It suits people who want convenience and a working routine.",
        href: "/moving-guide/neighbourhoods",
        linkLabel: "Compare Da Nang neighbourhoods",
      },
      {
        type: "paragraph",
        title: "Hội An: charm, slower pace, and tradeoffs",
        text: "Hội An is smaller and more atmospheric, with lantern-lit streets, rice fields, and beach areas nearby. Day to day it’s quieter, with fewer big-city services, and the old town can be crowded with visitors. Parts of the old town and low-lying areas are prone to flooding during heavy rain, so check the area carefully in rainy season.",
      },
      {
        type: "list",
        title: "Quick comparison",
        items: [
          "Services and healthcare: stronger in Da Nang.",
          "Atmosphere and walkable heritage: stronger in Hội An.",
          "Remote work and coworking: more options in Da Nang.",
          "Rainy-season flooding: check Hội An low-lying areas and ground floors carefully.",
          "Getting around: Da Nang is easier with Grab; in Hội An many people use a bicycle or scooter.",
        ],
      },
      {
        type: "paragraph",
        title: "A good middle option",
        text: "Many people base in southern Da Nang — near Ngũ Hành Sơn — for quicker access to Hội An while keeping city services close. You can also spend a month in each before committing.",
        href: "/areas",
        linkLabel: "Browse Da Nang areas",
      },
      {
        type: "paragraph",
        title: "Day trips",
        text: "If you live in Da Nang, Hội An is an easy day trip, so you don’t have to choose just one.",
        href: "/moving-guide/daily-life",
        linkLabel: "See the Hội An day trip idea",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Is Hội An cheaper than Da Nang?",
            answer:
              "It depends on the area and the building. Prices overlap, so compare actual listings rather than relying on a general rule.",
          },
          {
            question: "Which is better for remote work?",
            answer:
              "Da Nang usually has more coworking spaces and reliable internet options. Check the internet situation at any specific apartment in Hội An.",
          },
        ],
      },
    ],
  },
  {
    slug: "six-month-lease",
    heroImage: { src: "/guides/six-month-lease.jpg", alt: "Marble Mountains near Da Nang", position: "50% 50%" },
    title: "Short leases in Da Nang: is six months realistic?",
    hubLabel: "Six-month leases",
    summary:
      "Whether owners accept six-month leases, what it usually costs, and how to structure the money and the paperwork.",
    description:
      "Renting an apartment in Da Nang for six months: what owners accept, pricing, deposit and payment structure, visa fit, and what to put in the lease.",
    published: "2026-12-06",
    updated: "2026-12-26",
    blocks: [
      {
        type: "intro",
        text: "Many owners prefer a year, but six-month leases are common, especially in expat areas. Because owners take on more turnover risk, they may price a shorter lease slightly higher or ask for more upfront. Here’s how to approach it.",
      },
      {
        type: "list",
        title: "What to expect",
        items: [
          "Some listings state a minimum lease of six months or less; where a post doesn’t say, ask the agent.",
          "A shorter lease can mean a higher monthly rent than a one-year lease.",
          "Owners may ask for a larger deposit or several months’ rent upfront.",
          "Furnished places are easier to rent for six months than unfurnished ones.",
        ],
      },
      {
        type: "paragraph",
        title: "Match the lease to your visa",
        text: "A six-month lease and your permitted stay are separate things. Make sure your visa plan covers the whole period, or plan how you’ll extend or leave. The visa guide covers the common routes.",
        href: "/moving-guide/visas",
        linkLabel: "Read the visa guide",
      },
      {
        type: "paragraph",
        title: "Get the early-exit terms in writing",
        text: "Plans change. Agree in the lease what notice you must give, whether you lose any of your deposit if you leave early, and whether you can find a replacement tenant.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "Check the lease terms",
      },
      {
        type: "paragraph",
        title: "Try a month first",
        text: "If you aren’t sure about an area, take a one-month stay first, then sign a longer lease once you’ve seen what it’s like to live there.",
        href: "/moving-guide/one-to-three-month-rentals",
        linkLabel: "Read about one to three-month stays",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Will an owner rent for just six months?",
            answer:
              "Many will, especially for furnished apartments in expat areas. You can filter our listings by minimum lease. Many posts don’t state one, so ask about those too.",
          },
          {
            question: "Is a six-month lease more expensive per month?",
            answer:
              "Often a little, because the owner faces more turnover. It’s negotiable, so compare a few options.",
          },
        ],
      },
    ],
  },
  {
    slug: "rental-deposit-refund",
    heroImage: { src: "/guides/rental-deposit-refund.jpg", alt: "The Golden Bridge at Ba Na Hills above Da Nang", position: "50% 50%" },
    title: "Protecting and recovering your rental deposit in Da Nang",
    hubLabel: "Deposit refunds",
    summary:
      "How to protect your deposit from day one: the lease wording, handover record, and what to do if there’s a dispute.",
    description:
      "How to get your rental deposit back in Da Nang: lease wording, move-in and move-out records, common deductions, and what to do if the owner withholds it.",
    published: "2026-12-06",
    updated: "2026-12-22",
    blocks: [
      {
        type: "intro",
        text: "Two things make a deposit hard to recover: unclear lease wording and no record of the apartment’s condition. Both are easy to fix at the start. This guide is practical information, not legal advice — for a large sum or a serious dispute, talk to a local professional.",
      },
      {
        type: "list",
        variant: "steps",
        title: "Before you pay: check who you are paying",
        items: [
          "Ask for the owner’s ID card or passport and the ownership certificate (“sổ hồng”). If the certificate hasn’t been issued yet, ask for the purchase contract with the developer.",
          "If someone else signs, ask for the owner’s written authorisation (giấy ủy quyền).",
          "Compare the names on the ID, the certificate, the lease and the bank account. They should match.",
          "View the apartment in person or on a live video call before any money moves.",
          "Ask who will declare your temporary residence. An owner who can legally host you should have a clear answer.",
        ],
      },
      {
        type: "list",
        title: "Signs to stop and check before paying a deposit",
        items: [
          "You’re asked for a deposit to “hold” a home you haven’t seen.",
          "The bank account is in a different name from the lease, with no written authorisation.",
          "The rent is far below similar homes in the same area.",
          "The person can’t show ID or ownership papers, or keeps putting it off.",
          "The deposit terms are promised in chat but left out of the lease.",
        ],
      },
      {
        type: "list",
        title: "Protect your deposit from the start",
        items: [
          "Make sure the lease states the deposit amount, when it’s due back, and what it can be used for.",
          "Photograph and video the whole apartment on move-in, including existing damage.",
          "Sign a handover record that lists furniture, appliances, and meter readings.",
          "Pay by bank transfer and keep the receipt.",
        ],
      },
      {
        type: "list",
        title: "At move-out",
        items: [
          "Give notice in writing, as the lease requires.",
          "Clean the apartment and fix or report anything you damaged.",
          "Do a joint walk-through and sign a move-out record.",
          "Settle final utility bills and return all keys, and keep proof of the date.",
        ],
      },
      {
        type: "paragraph",
        title: "Common deductions",
        text: "Owners usually deduct for unpaid bills, damage beyond normal wear, missing items, or leaving before the agreed term. Ordinary wear is different from damage: under the Civil Code 2015 (Article 482), a tenant returns the property in the condition it was received, except for natural wear and tear, or as agreed. Your move-in photos and handover record are the best evidence of what was already there.",
      },
      {
        type: "paragraph",
        title: "If the owner won’t return it",
        text: "Start politely, in writing, pointing to the lease clause and your records, and give a reasonable deadline. A deposit is recognised in the Civil Code 2015 (Article 328): it is returned, or set against money you owe, once the contract is carried out. If writing doesn’t work, local mediation or advice from a legal professional is the next step. Keep every message.",
        href: "/avoid-scams",
        linkLabel: "Read the scams guide",
      },
      {
        type: "paragraph",
        title: "Prevention starts before you sign",
        text: "The best protection is a clear lease with a clear refund clause.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "Open the lease & deposit guide",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Who holds my deposit?",
            answer:
              "Normally the owner, or the agent acting for them. The lease should name who received it, the amount and the date. Da Nang Expat Rentals is not a party to the lease and holds no money.",
          },
          {
            question: "Is it safer to search through an agent or on my own?",
            answer:
              "The checks are the same either way: see the home, see the ownership papers, match the names and get the deposit terms in writing. An agent can save you time and translate; searching yourself gives you more to compare. In both cases, pay only the party named on the lease.",
          },
          {
            question: "How long does an owner have to return a deposit?",
            answer:
              "Whatever the lease says, so write a clear timeline into it — for example, within a set number of days after move-out and the final bills.",
          },
          {
            question: "Can the owner keep my deposit for normal wear?",
            answer:
              "Ordinary wear is usually not a reason for deductions, but disputes happen. A signed handover record makes it much easier to show what’s normal.",
          },
        ],
      },
    ],
  },
  {
    slug: "da-nang-with-kids",
    heroImage: { src: "/guides/da-nang-with-kids.jpg", alt: "Sun World Asia Park in Da Nang", position: "50% 50%" },
    title: "Moving to Da Nang with children: areas, schools, and what to check",
    hubLabel: "Da Nang with kids",
    summary:
      "How to choose an area and apartment for a family, and what to ask about schools, safety, and daily life.",
    description:
      "Moving to Da Nang with children: choosing a family-friendly area, apartment features, school questions, safety, healthcare, and day-to-day logistics.",
    published: "2026-12-06",
    updated: "2026-12-06",
    blocks: [
      {
        type: "intro",
        text: "Many families settle in Da Nang for the beach, the space, and the pace. Schooling and location drive most decisions. This guide covers what to weigh, without naming specific schools — fees, places, and curricula change, so check directly with any school you’re considering.",
      },
      {
        type: "paragraph",
        title: "Choose the area around school and commute",
        text: "Distance to school affects every day, so pick the school first where you can, then look for apartments within a reasonable commute. Quieter southern and inland neighbourhoods often suit families who want space and a calmer street.",
        href: "/moving-guide/neighbourhoods",
        linkLabel: "Compare the main areas",
      },
      {
        type: "list",
        title: "Questions for any school",
        items: [
          "What curriculum and language of instruction does it use?",
          "What are the fees, and what extras are charged?",
          "Is there a waiting list, and when does the school year start?",
          "Is there a school bus, and which areas does it cover?",
          "How does it support children who join mid-year?",
        ],
      },
      {
        type: "list",
        title: "Apartment features that matter for families",
        items: [
          "Balcony and window safety: check locks, railings, and gaps.",
          "A lift and building security for strollers and shopping.",
          "Space for play and study, and quiet at nap and homework times.",
          "Pool, playground, or park nearby.",
          "Reliable internet for remote work and online schooling.",
        ],
      },
      {
        type: "paragraph",
        title: "Healthcare and daily logistics",
        text: "Check where the nearest hospital or clinic is and how you’d get there, and that the apartment is on a street where taxis and Grab can reach you easily. In rainy season, check drainage and flooding risk.",
      },
      {
        type: "paragraph",
        title: "Budget",
        text: "School fees can be a large part of a family budget in addition to rent, so plan them alongside your monthly costs.",
        href: "/moving-guide/cost-of-living",
        linkLabel: "See example monthly costs",
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Which area is best for families?",
            answer:
              "It depends on your school and your commute. Many families look at quieter southern and inland areas for space, but check each street for traffic and noise.",
          },
          {
            question: "Should I choose the school or the apartment first?",
            answer:
              "Usually the school, because places can be limited and the commute shapes your daily life. Then search for apartments nearby.",
          },
        ],
      },
    ],
  },
  {
    slug: "utility-bills",
    heroImage: { src: "/guides/utility-bills.jpg", alt: "Round coracle fishing boats on the Da Nang coast", position: "50% 50%" },
    title: "Utility bills in Da Nang in {year}: what you’ll pay for and how to keep it sensible",
    hubLabel: "Utility bills",
    summary:
      "What the monthly bills usually look like, why electricity swings so much, and what to ask before you sign.",
    description:
      "Utility bills in Da Nang for renters: how electricity, water, and internet are billed, why air-conditioning drives costs, and what to ask a landlord.",
    published: "2026-12-06",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "Utilities are usually small next to rent, but they can surprise you. Electricity in particular depends on air-conditioning use and on how the owner bills you. Ask before you sign, and compare with the monthly costs in our cost-of-living guide.",
      },
      {
        type: "list",
        title: "What you’ll typically pay for",
        items: [
          "Electricity — often the biggest variable cost because of air-conditioning.",
          "Water — usually small.",
          "Internet — a monthly plan, sometimes included in the rent.",
          "Building service or management fees, where they apply.",
          "Cleaning, gas, or parking, depending on the building.",
        ],
      },
      {
        type: "paragraph",
        title: "How you’re billed matters",
        text: "Some owners pass on the supplier’s rate; others charge a fixed or higher rate per unit. Ask which applies, whether there’s a separate meter for your apartment, and how the meter is read. A higher rate on the same usage adds up quickly.",
      },
      // The shared block links to this guide, so the link is dropped here.
      { ...ELECTRICITY, href: undefined, linkLabel: undefined } as GuideBlock,
      {
        type: "list",
        title: "Questions to ask",
        items: [
          "How is electricity billed, and what’s the rate per unit?",
          "Can I see the last two or three monthly bills?",
          "Is internet included, and what speed?",
          "Are there building or service fees on top of rent?",
          "Who pays if a meter or appliance is faulty?",
        ],
      },
      {
        type: "tips",
        title: "Ways to keep bills sensible",
        items: [
          "Use air-conditioning in the room you’re in, not the whole flat.",
          "Check the meter on move-in day and photograph it.",
          "Ask about fibre internet if you work from home.",
        ],
      },
      {
        type: "paragraph",
        title: "Put it in the lease",
        text: "Write the billing method into the lease so there are no surprises.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "See the lease checklist",
      },
      {
        type: "paragraph",
        title: "Working from home",
        text: "If you work remotely, internet reliability matters more than the monthly price.",
        href: "/moving-guide/remote-work",
        linkLabel: "Read the remote work guide",
      },
      { type: "links", title: "Sources", items: ELECTRICITY_SOURCES },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Why is my electricity bill so high?",
            answer:
              "Usually air-conditioning, and sometimes a marked-up rate. Check the meter reading and the rate per unit against your lease.",
          },
          {
            question: "Is internet usually included in the rent?",
            answer:
              "Sometimes, but not always. Ask, and check the speed with a test during the viewing.",
          },
        ],
      },
    ],
  },
  {
    slug: "new-ward-names",
    heroImage: { src: "/guides/new-ward-names.jpg", alt: "Da Nang People's Committee building", position: "50% 50%" },
    title: "Da Nang’s new ward names since July 2025: which old wards are in which",
    hubLabel: "New ward names",
    summary:
      "The old and new wards side by side, and what the change means for the area names you see on listings.",
    description:
      "Da Nang’s old and new ward names since 1 July 2025: An Thuong and My An are in Ngu Hanh Son ward, Phuoc My is in An Hai ward. Full table for renters, and what to check on a lease.",
    published: "2026-12-06",
    updated: "2026-12-26",
    blocks: [
      {
        type: "intro",
        text: "In mid-2025 Da Nang merged with neighbouring Quảng Nam, and local government moved to a two-tier system of province-level city and communes and wards. District-level units were removed from the official structure, and many ward names and boundaries changed. For renters, the result is that official addresses and the names people use every day can differ. The table below follows the official resolution.",
      },
      {
        type: "paragraph",
        title: "What changed",
        text: "The new Da Nang covers a much larger area, with a reorganised set of wards and communes. Addresses on official documents now use the new ward names, while many residents, listings, and maps still use older district and neighbourhood names.",
      },
      {
        type: "compare",
        title: "Old and new wards of Da Nang and Hoi An",
        columns: ["Old wards in it", "What people call it"],
        rows: [
          { label: "Ngu Hanh Son", cells: ["My An, Khue My, Hoa Hai, Hoa Quy", "An Thuong, My An, Hoa Hai, FPT City"] },
          { label: "An Hai", cells: ["Phuoc My, An Hai Bac, An Hai Nam", "Son Tra: the beach side near An Thuong and the bridges"] },
          { label: "Son Tra", cells: ["Tho Quang, Nai Hien Dong, Man Thai", "Son Tra: the north, up to the peninsula"] },
          { label: "Hai Chau", cells: ["Thanh Binh, Thuan Phuoc, Thach Thang, Phuoc Ninh, Hai Chau", "City centre"] },
          { label: "Hoa Cuong", cells: ["Binh Thuan, Hoa Thuan Tay, Hoa Cuong Bac, Hoa Cuong Nam", "South of the centre, still called Hai Chau"] },
          { label: "Thanh Khe", cells: ["Xuan Ha, Chinh Gian, Thac Gian, Thanh Khe Tay, Thanh Khe Dong", "Thanh Khe"] },
          { label: "An Khe", cells: ["Hoa An, Hoa Phat, An Khe", "West of the airport"] },
          { label: "Hoa Xuan", cells: ["Hoa Xuan, and the communes Hoa Chau and Hoa Phuoc", "Hoa Xuan"] },
          { label: "Cam Le", cells: ["Hoa Tho Tay, Hoa Tho Dong, Khue Trung", "Cam Le"] },
          { label: "Hoa Khanh", cells: ["Hoa Khanh Nam, Hoa Minh, and the commune Hoa Son", "Lien Chieu"] },
          { label: "Lien Chieu", cells: ["Hoa Khanh Bac, and part of the commune Hoa Lien", "Lien Chieu"] },
          { label: "Hai Van", cells: ["Hoa Hiep Bac, Hoa Hiep Nam, the commune Hoa Bac, and part of Hoa Lien", "Lien Chieu, towards the Hai Van Pass"] },
          { label: "Hoi An", cells: ["Minh An, Cam Pho, Son Phong, Cam Nam, and the commune Cam Kim", "Hoi An Old Town"] },
          { label: "Hoi An Dong", cells: ["Cam Chau, Cua Dai, and the commune Cam Thanh", "Hoi An, Cua Dai"] },
          { label: "Hoi An Tay", cells: ["Thanh Ha, Tan An, Cam An, and the commune Cam Ha", "Hoi An, An Bang"] },
        ],
      },
      {
        type: "paragraph",
        title: "How area names still work day to day",
        text: "In conversation people still say An Thượng, Mỹ An, Sơn Trà, Ngũ Hành Sơn, and Hải Châu. These are the names we use to describe how each area feels, regardless of the official ward on paper.",
        href: "/moving-guide/neighbourhoods",
        linkLabel: "Compare the areas of Da Nang",
      },
      {
        type: "list",
        title: "What to check on your lease and registration",
        items: [
          "Use the full current address, including the ward.",
          "Make sure the address on the lease matches the one used for your residence registration.",
          "Ask your landlord which ward name is on the property’s paperwork.",
          "Be aware that older maps and apps may show previous names.",
        ],
      },
      {
        type: "paragraph",
        title: "Why it matters",
        text: "An address mismatch can slow paperwork such as registration or a visa extension, so it’s worth checking early.",
        href: "/moving-guide/temporary-residence-registration",
        linkLabel: "Read the registration guide",
      },
      {
        type: "links",
        title: "Source",
        items: [
          {
            label: "Resolution 1659/NQ-UBTVQH15 of 16 June 2025 (Government news portal, in Vietnamese)",
            href: "https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-quyet-so-1659-nq-ubtvqh15-sap-xep-cac-dvhc-cap-xa-cua-thanh-pho-da-nang-nam-2025-119250616202714604.htm",
            note: "All 23 wards, 70 communes and one special zone of the new Da Nang, in use since 1 July 2025",
            external: true,
          },
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Do I need to use the new ward name on my lease?",
            answer:
              "Use the full current address, and keep it consistent across your lease and registration. Check the exact wording with your landlord and the local authorities.",
          },
          {
            question: "Are the old district names still used?",
            answer:
              "Informally, yes, in conversation and many listings. Official documents use the current ward names.",
          },
        ],
      },
    ],
  },
];

/**
 * Time-sensitive guides put `{year}` in their title. It is filled with the year of `updated`, so the
 * year shown is always the year the content last changed — never a year we haven't reviewed it for.
 * Bump `updated` when you refresh one of these guides in a new year.
 */
export function fillGuideYear(text: string, updated?: string): string {
  if (!text.includes("{year}")) return text;
  const year = (updated ?? "").slice(0, 4);
  return year ? text.replaceAll("{year}", year) : text.replace(/\s*\(?\{year\}\)?/g, "");
}

export const GUIDE_ARTICLES: GuideArticle[] = [...RAW_GUIDE_ARTICLES, ...RENTAL_TYPE_GUIDES].map((a) => ({
  ...a,
  title: fillGuideYear(a.title, a.updated),
}));

export function getGuideArticle(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((a) => a.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return GUIDE_ARTICLES.map((a) => a.slug);
}

/** Hub / homepage order — Daily life featured first */
export function getGuideArticlesForHub(): GuideArticle[] {
  const featured = GUIDE_ARTICLES.find((a) => a.slug === "daily-life");
  if (!featured) return GUIDE_ARTICLES;
  return [featured, ...GUIDE_ARTICLES.filter((a) => a.slug !== "daily-life")];
}

/** Curated "keep reading" links so guides reference each other and the originals. */
const GUIDE_RELATED: Record<string, string[]> = {
  "cost-of-living": ["moving-costs", "utility-bills", "rent-apartment-as-foreigner", "neighbourhoods"],
  neighbourhoods: ["da-nang-or-hoi-an", "da-nang-with-kids", "new-ward-names", "apartment-viewing-checklist"],
  visas: ["temporary-residence-registration", "temporary-residence-card", "six-month-lease", "lease-and-deposit"],
  "remote-work": ["studio-apartments", "neighbourhoods", "utility-bills", "serviced-apartment-or-standard-rental"],
  "daily-life": ["da-nang-or-hoi-an", "neighbourhoods", "cost-of-living", "da-nang-with-kids"],
  "rent-apartment-as-foreigner": ["where-to-find-rentals", "short-term-or-long-term-rental", "rent-a-house", "lease-and-deposit"],
  "where-to-find-rentals": ["rent-apartment-as-foreigner", "short-term-or-long-term-rental", "rent-a-house", "studio-apartments"],
  "lease-and-deposit": ["rental-deposit-refund", "six-month-lease", "temporary-residence-registration", "utility-bills"],
  "apartment-viewing-checklist": ["lease-and-deposit", "utility-bills", "rent-apartment-as-foreigner", "neighbourhoods"],
  "temporary-residence-registration": ["temporary-residence-card", "visas", "new-ward-names", "lease-and-deposit"],
  "temporary-residence-card": ["temporary-residence-registration", "visas", "six-month-lease", "rent-apartment-as-foreigner"],
  "moving-costs": ["cost-of-living", "utility-bills", "one-to-three-month-rentals", "where-to-find-rentals"],
  "da-nang-or-hoi-an": ["neighbourhoods", "daily-life", "cost-of-living", "six-month-lease"],
  "six-month-lease": ["short-term-or-long-term-rental", "one-to-three-month-rentals", "lease-and-deposit", "visas"],
  "rental-deposit-refund": ["lease-and-deposit", "apartment-viewing-checklist", "six-month-lease", "moving-costs"],
  "da-nang-with-kids": ["rent-a-house", "neighbourhoods", "cost-of-living", "apartment-viewing-checklist"],
  "utility-bills": ["lease-and-deposit", "cost-of-living", "remote-work", "apartment-viewing-checklist"],
  "new-ward-names": ["temporary-residence-registration", "neighbourhoods", "lease-and-deposit", "visas"],
  "studio-apartments": ["one-to-three-month-rentals", "neighbourhoods", "remote-work", "apartment-viewing-checklist"],
  "one-to-three-month-rentals": ["short-term-or-long-term-rental", "studio-apartments", "serviced-apartment-or-standard-rental", "six-month-lease", "lease-and-deposit"],
  "serviced-apartment-or-standard-rental": ["one-to-three-month-rentals", "utility-bills", "studio-apartments", "lease-and-deposit"],
  "rent-a-house": ["da-nang-with-kids", "short-term-or-long-term-rental", "lease-and-deposit", "apartment-viewing-checklist"],
  "short-term-or-long-term-rental": ["one-to-three-month-rentals", "six-month-lease", "rent-a-house", "lease-and-deposit"],
};

export function getRelatedGuides(slug: string): GuideArticle[] {
  const wanted = GUIDE_RELATED[slug] ?? [];
  const picked = wanted
    .map((w) => GUIDE_ARTICLES.find((a) => a.slug === w))
    .filter((a): a is GuideArticle => Boolean(a) && a!.slug !== slug);
  if (picked.length >= 3) return picked;
  const rest = GUIDE_ARTICLES.filter((a) => a.slug !== slug && !picked.includes(a));
  return [...picked, ...rest].slice(0, 4);
}
