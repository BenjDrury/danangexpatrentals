import type { GuideArticle, GuideBlock } from "./living-guide";

/**
 * Guides about kinds of rental: studios, short furnished stays, serviced or standard.
 * Their live figures come from lib/guide-facts.ts; the Vietnamese is in guide-vi/f.ts.
 */

/** Checked 26 December 2026. Re-check when EVN changes its tariff. */
const ELECTRICITY_SOURCES = [
  {
    label: "Household electricity prices from 1 November 2026 (VietNamNet)",
    href: "https://vietnamnet.vn/en/vietnam-introduces-five-tier-household-electricity-pricing-cuts-average-tariff-2571332.html",
    note: "The five price steps, before VAT",
    external: true,
  },
  {
    label: "What tenants pay for electricity (Báo Văn Hóa, in Vietnamese)",
    href: "https://baovanhoa.vn/gia-dien-giam-nguoi-thue-tro-co-duoc-giam-tien-dien.html",
    note: "Circular 60/2025/TT-BCT on tenants’ electricity and the fines in Decree 133/2026/NĐ-CP",
    external: true,
  },
];

const ELECTRICITY: GuideBlock = {
  type: "paragraph",
  title: "What electricity should cost",
  text: "Since 1 November 2026, Vietnam’s household electricity price runs in five steps, from 1,901 ₫ per kWh for the first 100 kWh to 3,844 ₫ above 700 kWh, before VAT. Tenants renting a home to live in are covered by these prices. Where the owner hasn’t declared how many people live there, a flat 2,894 ₫ per kWh applies. Since 25 May 2026, an owner who charges tenants more than the regulated price can be fined 20–30 million ₫ and must refund the difference. Many homes are still advertised with a flat rate, so ask for the price per kWh and a recent bill before you agree. In a serviced building, ask which tariff the building itself pays.",
  href: "/moving-guide/utility-bills",
  linkLabel: "Read about utility bills",
};

export const RENTAL_TYPE_GUIDES: GuideArticle[] = [
  {
    slug: "studio-apartments",
    heroImage: { src: "/danang-my-khe-hotels.jpg", alt: "Apartment towers along My Khe Beach in Da Nang", position: "50% 60%" },
    title: "Renting a studio apartment in Da Nang ({year}): rents, areas and what to check",
    hubLabel: "Studio apartments",
    summary:
      "What studios cost in each area today, where to look near the beach or for remote work, and how to check a small space before you sign.",
    description:
      "Studio apartments for rent in Da Nang: live rents by area, An Thuong, My An and Ngu Hanh Son, studios near the beach, and checks for remote workers.",
    published: "2026-12-26",
    updated: "2026-12-26",
    blocks: [
      {
        type: "intro",
        text: "In Da Nang, “studio” means one room for sleeping, living and cooking, plus a bathroom. It covers a lot: a hotel-style room with a kettle and a small fridge, or a 40 m² apartment with a full kitchen and a balcony. Two studios at the same rent can be very different to live in, so compare what’s in the room, not the label.",
      },
      {
        type: "list",
        title: "Where to look for a studio",
        items: [
          "An Thuong and My An: cafés, gyms, coworking and My Khe Beach are within walking distance. An Thuong’s bar streets are noisy at night; the residential streets of My An are calmer.",
          "Ngu Hanh Son: this is the wider district name, still used in many adverts. It includes An Thuong and My An in the north, and Hoa Hai and FPT City in the south. Ask which one, because daily life differs.",
          "Son Tra (Phuoc My): beach mornings and more residential streets. Cafés are more spread out, so most people use a motorbike or Grab.",
          "Hai Chau: the city centre by the Han River, with markets and local food close by. The beach is a 10–15 minute ride.",
          "Hoa Hai and FPT City: newer buildings and quieter streets. Plan on having a motorbike.",
        ],
      },
      {
        type: "paragraph",
        title: "A studio near the beach",
        text: "“Near the beach” in an advert can mean one street back or a ten-minute ride. Ask for the building’s location on a map and time the walk yourself. Behind the front row of towers you give up the sea view and usually get less wind, salt and traffic noise. Close to the sea, look for rust on the air-conditioner and balcony rails, and for damp around the windows.",
        href: "/apartments?bedrooms=studio&has=beach",
        linkLabel: "See studios listed near the beach",
      },
      {
        type: "list",
        title: "If you work from the studio",
        items: [
          "Desk and chair: ask for a photo of both with a tape measure. A dining stool is fine for a weekend and hard on your back for three months.",
          "Internet: run a speed test and a video call in the spot where you’ll sit. Ask whether the line is yours or shared by the whole building.",
          "Noise: visit once on a weekday morning, when building work starts, and once after 9 pm.",
          "Light and heat: a west-facing window makes a small room hot in the afternoon. Check that the air-conditioner reaches the desk.",
          "Backup: a data SIM covers you when the building’s internet stops.",
        ],
      },
      {
        type: "list",
        title: "Ten-minute check at the viewing",
        items: [
          "Kitchen: is there a hob, a sink and an extractor, or only a kettle and a fridge? In one room, cooking smells reach the bed.",
          "Window: does it open to the outside, or onto a corridor or light well?",
          "Bathroom: run the shower and the hot water, and check that the floor drains.",
          "Laundry: is the washing machine in the room, shared, or paid per load? Where do clothes dry when it rains?",
          "Storage: is there room for a suitcase and a place to hang clothes?",
          "Meter: is there an electricity meter for this studio only? Photograph the reading on move-in day.",
          "Door: does it lock from inside, and who else holds a key?",
        ],
      },
      {
        type: "paragraph",
        title: "Studio or one-bedroom?",
        text: "A studio costs less to rent and to cool, and it suits one person who spends the day outside. Consider a one-bedroom if you take calls while someone else is at home, if you work late, or if two of you are staying more than a month or two: a door between the bed and the desk is what you pay for. Compare today’s rents for both in the area you want before you decide.",
        href: "/apartments?bedrooms=1",
        linkLabel: "See one-bedroom apartments",
      },
      ELECTRICITY,
      {
        type: "links",
        title: "Studio searches",
        items: [
          { label: "Studios in An Thuong and My An", href: "/apartments?area=an-thuong-my-an&bedrooms=studio", external: false },
          { label: "Studios in Son Tra", href: "/apartments?area=phuoc-my-son-tra&bedrooms=studio", external: false },
          { label: "Studios in Hai Chau", href: "/apartments?area=hai-chau-core&bedrooms=studio", external: false },
          { label: "Studios under $300 a month", href: "/apartments?bedrooms=studio&max_price=300", external: false },
          { label: "Furnished studios", href: "/apartments?bedrooms=studio&furnished=1", external: false },
        ],
      },
      { type: "links", title: "Sources", items: ELECTRICITY_SOURCES },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Where should I look for a studio near the beach in Da Nang?",
            answer:
              "Start with An Thuong and My An if you want cafés and coworking on foot, and Son Tra (Phuoc My) if you want calmer streets. Both are beside My Khe Beach. Ask for the location on a map, because “near the beach” can mean very different distances.",
          },
          {
            question: "Is Ngu Hanh Son a good area for a remote worker?",
            answer:
              "The north of Ngu Hanh Son, around An Thuong and My An, has cafés and coworking within walking distance. The south, around Hoa Hai and FPT City, is quieter and more spread out, so you’ll want a motorbike. Test the internet in the studio itself: it depends on the building more than the area.",
          },
          {
            question: "Are studios in Da Nang furnished?",
            answer:
              "Most studios on our site are listed as furnished. That usually means a bed, wardrobe, air-conditioner and fridge. Ask for a written list of what stays, including the desk, the washing machine and the kitchen equipment.",
          },
          {
            question: "Can I rent a studio for only a few months?",
            answer:
              "Some owners accept three months, and a few accept one. Many adverts don’t state a minimum, so ask. Get the length, the rent and the notice period in writing.",
          },
        ],
      },
      {
        type: "paragraph",
        title: "Next step",
        text: "Tell us your budget, dates and area, and we send a shortlist within 24 hours, free for renters. We check with the agent that each home is still available before you arrange a viewing. You sign with the owner or their agent, and our part ends when you sign.",
        href: "/contact",
        linkLabel: "Tell us what you need",
      },
    ],
  },
  {
    slug: "one-to-three-month-rentals",
    heroImage: { src: "/danang-my-khe.jpg", alt: "Aerial view of My Khe Beach and the Da Nang coastline", position: "50% 55%" },
    title: "Renting a furnished apartment in Da Nang for one to three months ({year})",
    hubLabel: "One to three months",
    summary:
      "How to find a furnished place for one, two or three months: which homes accept it, what they ask, and what to agree in writing.",
    description:
      "Furnished apartments in Da Nang for a one to three-month stay: live rents, which owners accept short leases, Airbnb or local rental, visa days and deposits.",
    published: "2026-12-26",
    updated: "2026-12-26",
    blocks: [
      {
        type: "intro",
        text: "One to three months falls between two markets. Holiday sites are easy to book and priced for tourists. Ordinary leases cost less, and many owners prefer six or twelve months. The homes to look for are in the middle: furnished, ready to move into, with an owner who says yes to a short lease.",
      },
      {
        type: "compare",
        title: "Which route fits your stay",
        columns: ["What usually works", "What to watch"],
        rows: [
          { label: "Up to a month", cells: ["A monthly rate on a booking site, or a serviced apartment", "Compare the full total with fees and electricity"] },
          { label: "One to two months", cells: ["A serviced apartment, or an owner who rents by the month", "Few owners advertise one month, so ask"] },
          { label: "Three months", cells: ["A furnished apartment on a three-month lease", "Count your visa days before you agree the end date"] },
          { label: "Not sure yet", cells: ["One month first, then a longer lease in the area you like", "Ask for the three-month price at the start"] },
        ],
      },
      {
        type: "list",
        variant: "steps",
        title: "How to arrange a three-month stay",
        items: [
          "Fix your dates and count the days. Three calendar months can be 92 days, and an e-visa allows up to 90.",
          "Book a week somewhere simple if you’re not in Da Nang yet, so you can view homes in person.",
          "Shortlist furnished homes that accept three months, then ask about homes that don’t state a minimum.",
          "Send every agent the same message (there’s one below), so the answers are easy to compare.",
          "View in person, or on a live video call that shows the street, the front door and the desk.",
          "Get a short written lease: names, address, dates, rent, deposit, electricity price and what happens if you leave early.",
          "Pay only the person named on the lease, after you’ve viewed and checked the owner’s papers.",
          "Ask who declares your temporary residence, and keep a copy of the confirmation.",
        ],
      },
      {
        type: "paragraph",
        title: "A message you can copy",
        text: "“Hello, I’m looking for a furnished studio or one-bedroom in Da Nang from [date] to [date]. Is this home available for those dates, and do you accept a lease of that length? What is the monthly rent for that period, the deposit, and the electricity price per kWh? Are Wi-Fi, water and cleaning included? Can you send a video of the apartment and its location on a map? Thank you.”",
      },
      {
        type: "list",
        title: "What makes a short lease cost more",
        items: [
          "Length: the owner has to find a new tenant sooner, so ask for the one, three and six-month price together.",
          "What’s included: Wi-Fi, cleaning and water in the rent can make a higher price the better deal.",
          "Season: beach areas are busiest in the dry months, roughly February to August. Start asking earlier for those dates.",
          "Set-up costs: a chair, a pan or bedding you have to buy is spread over three months instead of twelve.",
          "Agency fee: if an agent charges one, ask how it’s worked out for a short lease.",
        ],
      },
      {
        type: "paragraph",
        title: "Airbnb or a local rental for a month?",
        text: "Compare totals for the same dates. For the booking site, take the final price at checkout, with fees. For the local rental, add rent, electricity, water, Wi-Fi, cleaning and any agency fee. A booking site gives you a platform to complain to and a clear cancellation policy. A local lease usually asks for a deposit and gives you more homes to choose from as the stay gets longer. For a few weeks, the convenience can be worth paying for; at three months, get a quote for both.",
      },
      {
        type: "paragraph",
        title: "Match the lease to your visa",
        text: "Vietnam’s e-visa is open to all nationalities and allows a stay of up to 90 days, with single or multiple entry. The lease and your permitted stay are separate, so a lease that runs past your visa doesn’t extend it. End the lease on or before your last permitted day, or agree in writing that you can leave with a month’s notice.",
        href: "/moving-guide/visas",
        linkLabel: "Read the visa guide",
      },
      {
        type: "list",
        title: "What to put in a short lease",
        items: [
          "Exact move-in and move-out dates, not “three months”.",
          "Whether you can extend, by when you must say so, and at what rent.",
          "The deposit, the reasons money can be deducted, and the day it’s returned. On a short stay, ask for the check and the refund before your flight.",
          "What you owe if you leave early.",
          "The list of furniture and equipment, with photos.",
        ],
      },
      ELECTRICITY,
      {
        type: "links",
        title: "Searches for short stays",
        items: [
          { label: "Homes that accept three months or less", href: "/apartments?max_lease_months=3", external: false },
          { label: "Furnished one-bedrooms that accept three months", href: "/apartments?bedrooms=1&furnished=1&max_lease_months=3", external: false },
          { label: "Homes that accept one month", href: "/apartments?max_lease_months=1", external: false },
          { label: "Furnished studios, any lease length", href: "/apartments?bedrooms=studio&furnished=1", external: false },
          { label: "Staying six months?", href: "/moving-guide/six-month-lease", external: false },
        ],
      },
      {
        type: "links",
        title: "Sources",
        items: [
          { label: "Vietnam e-visa portal", href: "https://evisa.gov.vn", note: "The official place to apply", external: true },
          {
            label: "Visa requirements (Vietnam’s national tourism site)",
            href: "https://vietnam.travel/plan-your-trip/visa-requirements",
            note: "E-visa open to all nationalities, up to 90 days",
            external: true,
          },
          ...ELECTRICITY_SOURCES,
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Is a three-month lease possible in Da Nang?",
            answer:
              "Yes. Some owners advertise a three-month minimum, and others agree when you ask. Check that the home is furnished, because not every short lease is. The number of homes on our site that accept it today is at the top of this guide.",
          },
          {
            question: "Can I arrange an apartment before I arrive?",
            answer:
              "You can shortlist, ask questions and view by live video before you travel. Hold off paying a deposit until you’ve seen the home, in person or live on video, and checked that the person you’re paying may rent it out.",
          },
          {
            question: "I have $600 a month for three months. What can I rent?",
            answer:
              "Compare $600 with the typical rents in the table above, then keep part of it for electricity and any bills outside the rent. If one-bedrooms leave no room for that, look at studios, or a street further from the beach.",
          },
          {
            question: "Do I need to register my address for a short stay?",
            answer:
              "Yes. A foreigner’s temporary residence has to be declared at every address, whatever the length of stay. The landlord, or someone they authorise, does it, normally within 12 hours of your arrival.",
          },
        ],
      },
      {
        type: "paragraph",
        title: "Next step",
        text: "Send us your dates, budget and area. We ask the agents which homes are free and accept your length of stay, and send a shortlist within 24 hours, free for renters. You sign with the owner or their agent, and our part ends when you sign.",
        href: "/contact",
        linkLabel: "Tell us your dates",
      },
    ],
  },
  {
    slug: "serviced-apartment-or-standard-rental",
    heroImage: { src: "/danang-dragon-bridge.jpeg", alt: "The Dragon Bridge over the Han River in Da Nang", position: "50% 50%" },
    title: "Serviced apartment or standard rental in Da Nang: what’s included and which to choose",
    hubLabel: "Serviced or standard",
    summary:
      "How the two differ on bills, cleaning, lease length and privacy, and how to compare their real monthly cost.",
    description:
      "Serviced apartments compared with standard rentals in Da Nang: what’s included, lease length, electricity, cleaning, internet for remote work and total cost.",
    published: "2026-12-26",
    updated: "2026-12-26",
    blocks: [
      {
        type: "intro",
        text: "There’s no fixed definition of “serviced” in Da Nang adverts. One building cleans twice a week and changes the sheets; another uses the word because Wi-Fi is included. Decide which services you’d really pay for, then ask about each one by name.",
      },
      {
        type: "compare",
        title: "Side by side",
        columns: ["Serviced apartment", "Standard rental"],
        rows: [
          { label: "Who you deal with", cells: ["A building manager or reception", "The owner, or their agent"] },
          { label: "Usual stay", cells: ["From a month, sometimes less", "Often six or twelve months; some accept three"] },
          { label: "Cleaning", cells: ["Often included; ask how often", "You arrange and pay for it"] },
          { label: "Wi-Fi", cells: ["Usually included, often shared", "Your own line, or the owner’s"] },
          { label: "Electricity", cells: ["Often charged on top, by meter", "By meter, on top of rent"] },
          { label: "Repairs", cells: ["Building staff", "The owner; agree how fast in the lease"] },
          { label: "Space", cells: ["Mostly studios and one-bedrooms", "Studios up to whole houses"] },
          { label: "Privacy", cells: ["Staff may come in to clean", "You agree when the owner may visit"] },
        ],
      },
      {
        type: "list",
        title: "Choose a serviced apartment if",
        items: [
          "You’re staying one to three months, or you’re new to the city and want to learn the areas first.",
          "You’d rather not set up internet, buy kitchen things or find a cleaner.",
          "You live alone or as a couple and one room or one bedroom is enough.",
          "You want someone in the building when something breaks.",
        ],
      },
      {
        type: "list",
        title: "Choose a standard rental if",
        items: [
          "You’re staying six months or more and want to spread set-up costs over a longer lease.",
          "You need a second bedroom, a separate workspace or a house.",
          "You want your own internet line and more control over the space.",
          "You’re comfortable agreeing bills and repairs directly with an owner.",
        ],
      },
      {
        type: "list",
        variant: "steps",
        title: "How to compare the real monthly cost",
        items: [
          "Write down the rent for the exact number of months you’ll stay.",
          "Add electricity: the price per kWh, multiplied by the usage on a recent bill for that home.",
          "Add water, Wi-Fi, parking and any building fee that isn’t included.",
          "Add cleaning and laundry, if you’d pay for them in a standard rental.",
          "Add anything you’d have to buy, divided by the number of months you’ll stay.",
          "Compare the two totals. If they’re close, choose on location, noise and light.",
        ],
      },
      {
        type: "list",
        title: "Working remotely: what changes",
        items: [
          "Shared Wi-Fi can slow down in the evening. In a serviced building, test it after 8 pm as well as during the day.",
          "Ask whether you can add your own internet line, and who pays if you leave early.",
          "Find out when cleaning happens, so it doesn’t land in the middle of your calls.",
          "Ask for a proper desk and chair. Either type of owner may add them if you ask before signing.",
        ],
      },
      {
        type: "list",
        title: "Questions to ask a serviced building",
        items: [
          "Which services are in the rent, and how often? Ask for the list in writing.",
          "What is the electricity price per kWh, and can I see last month’s bill for this unit?",
          "What does the price become if I stay three months instead of one?",
          "Can you show me the exact unit, not a similar one?",
          "Who declares my temporary residence, and will I get a copy of the confirmation?",
          "When is the deposit returned after I leave?",
        ],
      },
      ELECTRICITY,
      { type: "links", title: "Sources", items: ELECTRICITY_SOURCES },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Is a serviced apartment more expensive than a standard rental in Da Nang?",
            answer:
              "The rent is often higher for the same size, because it pays for cleaning, Wi-Fi and staff. The gap can close on a short stay, when you’d otherwise pay to set up a standard rental. Compare the monthly totals for the length you’re staying.",
          },
          {
            question: "What does a serviced apartment in Da Nang include?",
            answer:
              "Usually furniture, Wi-Fi and some cleaning. Electricity is often extra. Because each building decides for itself, ask for the list in writing with the cleaning frequency and the electricity price.",
          },
          {
            question: "Which is better for a remote worker?",
            answer:
              "For one to three months, a serviced apartment saves setting up internet and furniture. For longer, a standard rental lets you have your own line and a separate workspace. In both, run a video call from the desk before you agree.",
          },
          {
            question: "Can I get cleaning in a standard rental?",
            answer:
              "Yes. You can arrange a cleaner yourself, or ask the owner or agent whether the building has one. Agree the price per visit, and who has the key.",
          },
        ],
      },
      {
        type: "paragraph",
        title: "Next step",
        text: "Few adverts on our site use the word “serviced”, so tell us which services matter to you: cleaning, Wi-Fi, a lift or a desk. We ask the agents and send a shortlist within 24 hours, free for renters. You sign with the owner or their agent, and our part ends when you sign.",
        href: "/contact",
        linkLabel: "Tell us what you need",
      },
    ],
  },
];
