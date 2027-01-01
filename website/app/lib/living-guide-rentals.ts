import type { GuideArticle, GuideBlock } from "./living-guide";

/**
 * Guides about kinds of rental: studios, short furnished stays, serviced or standard.
 * Their live figures come from lib/guide-facts.ts; the Vietnamese is in guide-vi/f.ts.
 */

/** Checked 26 December 2026. Re-check when EVN changes its tariff. */
export const ELECTRICITY_SOURCES = [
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

export const ELECTRICITY: GuideBlock = {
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
    updated: "2027-01-01",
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
        text: "Tell us your budget, dates and area, and we email you homes to start with, free for renters. We ask the agent if the ones you like are still free. You sign with the owner or their agent, and our part ends when you sign.",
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
    updated: "2027-01-01",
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
        text: "Send us your dates, budget and area. We ask the agents which homes are free and accept your length of stay, and pass on the answers, free for renters. You sign with the owner or their agent, and our part ends when you sign.",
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
        text: "Few adverts on our site use the word “serviced”, so tell us which services matter to you: cleaning, Wi-Fi, a lift or a desk. We ask the agents and pass on the answers, free for renters. You sign with the owner or their agent, and our part ends when you sign.",
        href: "/contact",
        linkLabel: "Tell us what you need",
      },
    ],
  },
  {
    slug: "rent-a-house",
    heroImage: { src: "/guides/rent-apartment-as-foreigner.jpg", alt: "Da Nang apartment towers and city streets from above", position: "50% 50%" },
    title: "Renting a house or villa in Da Nang ({year}): rents, areas and what to check",
    hubLabel: "Houses and villas",
    summary:
      "What houses and villas cost by number of bedrooms today, where to look, and the checks a whole house needs before you sign.",
    description:
      "How to rent a house or villa in Da Nang: live rents by bedrooms, areas for families, long-term and monthly leases, pools, and what to check before you sign.",
    published: "2026-12-27",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "A house in Da Nang is usually a tall, narrow townhouse with two to four floors on a street or a lane. A villa stands on a wider plot, often with a garden, parking or a pool, and costs more. Both give you space and a front door of your own. They also give you more to look after than an apartment, so check the building as well as the rooms.",
      },
      {
        type: "compare",
        title: "House, villa or apartment",
        columns: ["House", "Villa", "Apartment"],
        rows: [
          { label: "Suits", cells: ["Families, friends sharing, people with pets", "Families who want a garden or pool", "One or two people, shorter stays"] },
          { label: "Bedrooms", cells: ["Mostly three or four", "Mostly three to five", "Mostly studios to two"] },
          { label: "Furniture", cells: ["Often furnished; some come empty", "Often furnished", "Usually furnished"] },
          { label: "Lease", cells: ["Often a year; ask about six months", "Often a year; ask about shorter", "From three months in some buildings"] },
          { label: "Who fixes things", cells: ["The owner; agree how fast", "The owner; pool and garden need their own agreement", "The owner or building staff"] },
          { label: "Security", cells: ["Your own gate and locks", "Your own gate, or a guarded estate", "Reception or a shared door in many buildings"] },
        ],
      },
      {
        type: "list",
        title: "Where to look for a house",
        items: [
          "Hai Chau: city streets close to markets, hospitals and offices. Expect tall townhouses, lanes and traffic noise.",
          "An Thuong and My An: the beach and cafés are close. Look at the residential streets, away from the bars.",
          "Son Tra (Phuoc My): beach mornings and calmer streets, with houses in the grid behind the coast road.",
          "Hoa Xuan and Cam Le: newer, wider streets south of the centre. Plan on a motorbike or car to reach the beach.",
          "Hoa Hai and FPT City: newer houses and villas in the south, with a longer ride to the centre.",
          "Thanh Khe: a local area between the centre and the airport side of the city. Listen for aircraft at the viewing.",
        ],
      },
      {
        type: "list",
        title: "Words you’ll see in Vietnamese adverts",
        items: [
          "Nhà nguyên căn: a whole house, not a room in one.",
          "Biệt thự: a villa.",
          "Mặt tiền: on the street front. Handy for a business, and noisier to live in.",
          "Kiệt or hẻm: a lane. It’s often quieter; check that a car or taxi can reach the door.",
          "Nội thất đầy đủ: fully furnished. Nhà trống: empty.",
          "Cọc: the deposit. Thanh toán: how the rent is paid, for example every three months.",
        ],
      },
      {
        type: "list",
        variant: "steps",
        title: "How to rent a house, step by step",
        items: [
          "Decide what the house must have: bedrooms, a ground-floor room, parking, a garden or pool, space for pets.",
          "Choose the area by your daily trips: school, work and the beach.",
          "Ask each owner or agent the same things: rent, minimum lease, deposit, how often rent is paid, and what stays in the house.",
          "View by day, then pass by in the evening to hear the street.",
          "Go through the checks below and write down what must be fixed before you move in.",
          "Compare the owner’s ID with the ownership certificate and the name on the lease.",
          "Agree repairs, pool and garden care, and the notice for leaving early, in writing.",
          "Pay the person named on the lease, get a receipt, and photograph every room on the day you move in.",
        ],
      },
      {
        type: "list",
        title: "What to check in a whole house",
        items: [
          "Water: run the taps and shower on the top floor. Ask about the roof tank and the pump.",
          "Damp: look at ceilings under the roof, around windows, and behind wardrobes.",
          "Rain: ask the owner and a neighbour how high water came on the street last autumn.",
          "Air conditioning: count the units and turn each one on. Several running at once decide your electricity bill.",
          "Stairs: check the rails and steepness if you have small children or older parents.",
          "Way out: find a second exit besides the front gate, and check that window bars can open.",
          "Noise: look for karaoke, a school, a workshop or an empty plot where building could start.",
          "Pets: get permission in the lease, not only in a message.",
        ],
      },
      {
        type: "list",
        title: "Extra questions for a villa with a pool",
        items: [
          "Who cleans the pool, how often, and who pays?",
          "Is the pool pump on your electricity meter?",
          "Who looks after the garden, and when do they come?",
          "Is there a management fee for the estate, and is it in the rent?",
          "Can the pool be fenced or covered if you have small children?",
        ],
      },
      {
        type: "paragraph",
        title: "Rent, deposit and how often you pay",
        text: "Some adverts for houses ask for the rent three or six months at a time, plus a deposit. Ask for monthly or quarterly payment before you agree the price, because it’s easier to settle then. Put the amount, the payment dates and the rules for returning the deposit in the lease. The more you pay ahead, the more it matters that the owner’s papers match.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "Check the lease terms",
      },
      ELECTRICITY,
      {
        type: "links",
        title: "House and villa searches",
        items: [
          { label: "Houses for rent in Da Nang", href: "/apartments?type=house", external: false },
          { label: "Villas for rent in Da Nang", href: "/apartments?type=villa", external: false },
          { label: "Homes with a pool", href: "/apartments?has=pool", external: false },
          { label: "Homes that allow pets", href: "/apartments?has=pets", external: false },
          { label: "Moving with children?", href: "/moving-guide/da-nang-with-kids", external: false },
        ],
      },
      { type: "links", title: "Sources", items: ELECTRICITY_SOURCES },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "Can a foreigner rent a house in Da Nang?",
            answer:
              "Yes. Foreigners rent whole houses and villas in Da Nang the same way as apartments: a written lease with the owner or their agent, your passport, and a temporary residence declaration at the address. The lease doesn’t replace a visa.",
          },
          {
            question: "How much does it cost to rent a house in Da Nang?",
            answer:
              "It depends mostly on bedrooms, area and whether it’s a house or a villa. The table at the top of this guide shows today’s typical asking rents from homes on our site. Add electricity, water and internet, which are usually outside the rent.",
          },
          {
            question: "Can I rent a house in Da Nang by the month?",
            answer:
              "It’s possible, and harder than with an apartment. Few house adverts state a short minimum lease, so ask the owner directly. For a month or two, a villa on a booking site or a serviced apartment is usually easier to arrange.",
          },
          {
            question: "Where should a family rent a house in Da Nang?",
            answer:
              "Start from the school run, then choose the area. Hoa Xuan and Hoa Hai have newer, wider streets, Son Tra and My An are close to the beach, and Hai Chau is close to hospitals and offices. Visit at school time to see the traffic.",
          },
          {
            question: "How do I find a villa with a pool for monthly rent?",
            answer:
              "Filter villas by pool, then ask each owner whether they accept your number of months and what the price is for that period. Ask who cleans the pool and whether the pump runs on your electricity meter, because both change the monthly total.",
          },
        ],
      },
      {
        type: "paragraph",
        title: "Next step",
        text: "Send us the number of bedrooms, your budget, the area and how long you’re staying. We ask the agents which houses are free and pass on the answers, free for renters. You sign with the owner or their agent, and our part ends when you sign.",
        href: "/contact",
        linkLabel: "Tell us what you need",
      },
    ],
  },
  {
    slug: "short-term-or-long-term-rental",
    heroImage: { src: "/guides/lease-and-deposit.jpg", alt: "Da Nang city lights at night", position: "50% 50%" },
    title: "Short-term or long-term rental in Da Nang ({year}): which lease length to choose",
    hubLabel: "Short or long lease",
    summary:
      "One month, three months, six months or a year: how each works in Da Nang, what changes in price and terms, and how to choose.",
    description:
      "Short-term and long-term rentals in Da Nang compared: monthly stays, three-month, six-month and one-year leases, price, deposit, visa days and leaving early.",
    published: "2026-12-27",
    updated: "2027-01-01",
    blocks: [
      {
        type: "intro",
        text: "There’s no official line between short-term and long-term in Da Nang. On this site, short-term means a minimum lease of three months or less. Most owners who let an ordinary apartment or house think in six or twelve months. The right length depends on how sure you are about the city, the area and your visa.",
      },
      {
        type: "compare",
        title: "Lease lengths side by side",
        columns: ["What you usually get", "Good if", "Watch out for"],
        rows: [
          { label: "One month", cells: ["A monthly rate on a booking site, or a serviced apartment", "You’ve just arrived", "Few ordinary owners accept it"] },
          { label: "Three months", cells: ["A furnished studio or one-bedroom", "You’re here for one e-visa", "Three calendar months can be more than 90 days"] },
          { label: "Six months", cells: ["Most furnished apartments, some houses", "You know the area and want choice", "The price may be a little above a one-year lease"] },
          { label: "One year", cells: ["The widest choice, including houses and villas", "You work or have school here", "Leaving early can cost the deposit"] },
        ],
      },
      {
        type: "list",
        title: "Choose a short-term rental if",
        items: [
          "You haven’t lived in Da Nang before and want to try an area first.",
          "Your permitted stay is 90 days or less.",
          "You want furniture, Wi-Fi and cleaning ready on day one.",
          "You’d rather pay more a month than be tied to a date you may not keep.",
        ],
      },
      {
        type: "list",
        title: "Choose a long-term rental if",
        items: [
          "You’re staying six months or more, and your visa plan covers it.",
          "You need a house, several bedrooms or space for pets.",
          "You want a lower monthly price and are ready to negotiate for it.",
          "You want your own internet line and to choose your own furniture.",
        ],
      },
      {
        type: "list",
        variant: "steps",
        title: "Start short, then sign long",
        items: [
          "Book two to four weeks in the area you think you’ll like.",
          "Walk it in the morning, at rush hour and late in the evening.",
          "View homes from the second week, when you know which streets you’d choose.",
          "Ask for the price for three, six and twelve months together, so you see what the longer lease saves.",
          "Sign for the length your visa plan supports, with an option to extend at an agreed rent.",
        ],
      },
      {
        type: "list",
        title: "What to negotiate for each length",
        items: [
          "Short: the total for your exact dates, with electricity, cleaning and Wi-Fi spelled out.",
          "Short: the deposit back on the day you leave, after a check together.",
          "Long: a lower rent, or repairs and furniture done before you move in.",
          "Long: rent paid monthly or every three months, instead of six months ahead.",
          "Long: the notice you must give, and what happens to the deposit if you leave early.",
          "Any length: the right to extend, the date to say so, and the rent after that.",
        ],
      },
      {
        type: "paragraph",
        title: "Leaving a long lease early",
        text: "Agree this before you sign. Ask for a clause that lets you leave with a fixed notice, for example 30 or 60 days, and says how much of the deposit you keep. Some owners also agree to a replacement tenant. If your visa could change, write that in as a reason for leaving.",
        href: "/moving-guide/lease-and-deposit",
        linkLabel: "Check the lease terms",
      },
      {
        type: "paragraph",
        title: "Your visa and your lease are separate",
        text: "Vietnam’s e-visa allows a stay of up to 90 days. A one-year lease doesn’t extend it, and owners may still ask how long you’re allowed to stay. Whatever the length, your temporary residence has to be declared at the address, normally by the landlord.",
        href: "/moving-guide/visas",
        linkLabel: "Read the visa guide",
      },
      {
        type: "links",
        title: "Searches and guides by length",
        items: [
          { label: "Homes that accept three months or less", href: "/apartments?max_lease_months=3", external: false },
          { label: "All apartments and houses for rent in Da Nang", href: "/apartments", external: false },
          { label: "Renting for one to three months", href: "/moving-guide/one-to-three-month-rentals", external: false },
          { label: "Is a six-month lease realistic?", href: "/moving-guide/six-month-lease", external: false },
          { label: "Renting a house or villa", href: "/moving-guide/rent-a-house", external: false },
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
        ],
      },
      {
        type: "faq",
        title: "Common questions",
        items: [
          {
            question: "What counts as a long-term rental in Da Nang?",
            answer:
              "Usually six months or more, and many owners mean a full year. There’s no official definition, so ask for the minimum number of months. Three months or less is normally treated as short-term.",
          },
          {
            question: "Is a long-term rental cheaper than a short-term one in Da Nang?",
            answer:
              "Often, for the same home, because the owner has fewer empty weeks. How much depends on the owner and the season. Ask for the three, six and twelve-month price of the same apartment, then compare totals with bills included.",
          },
          {
            question: "How do I find a long-term rental in Da Nang?",
            answer:
              "Choose the area, shortlist homes, and ask each agent for the twelve-month price and the payment schedule. View in person, check that the owner’s ID matches the ownership certificate, and agree the early-exit terms before you pay a deposit.",
          },
          {
            question: "Can I rent an apartment in Da Nang for just one month?",
            answer:
              "Yes, though few ordinary owners advertise it. Serviced apartments and monthly rates on booking sites are the usual routes. The table at the top of this guide shows how many homes on our site accept one month today.",
          },
          {
            question: "Can I sign a one-year lease on a 90-day visa?",
            answer:
              "Some owners agree to it, and the lease gives you no right to stay longer. If you do, ask for a clause that lets you leave with notice if you can’t renew your stay.",
          },
        ],
      },
      {
        type: "paragraph",
        title: "Next step",
        text: "Tell us your dates and whether you could stay longer. We ask the agents which homes are free for that length and what the rent would be, and pass on the answers, free for renters. You sign with the owner or their agent, and our part ends when you sign.",
        href: "/contact",
        linkLabel: "Tell us your dates",
      },
    ],
  },
];
