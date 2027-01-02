# SEO / GEO (AI answer engines): what we learned and how we work

Source: Peec AI project "Danangexpatrentals". Figures are for 6–12 December 2026.

## Where we stand
| Prompts | Our visibility | Best competitor (Alice Rentals) |
|---|---|---|
| Branded (name us) | 98% | 7% |
| **Non-branded** (the ones that matter) | **2.6%** | 16% |

Always judge progress on the **non-branded** tag. The blended figure (about 22%) is mostly branded prompts.

## What AI engines actually cite
- Our pages in non-branded answers: `/avoid-scams` (73 citations) and the homepage (42), then `/moving-guide/where-to-find-rentals` (22 citations from 10 retrievals) and `/how-it-works` (16). Area pages and most guides are barely retrieved.
- Winners elsewhere are long, specific how-to pages: mvpvietnam's scam guide (713 citations), dananghomii's "best areas + rents" page (375), HelpRent's "deposit, contract, electricity, scams" guide (262).
- The engines' own searches often include: neighbourhood comparisons ("An Thuong vs Son Tra"), "quiet", "reliable internet", "remote workers", and the current year.

## Specific apartment searches (26 Dec 2026)
Baseline, 6–26 December: for "studio near the beach", "furnished apartment for three months" and "studio in Ngu Hanh Son", ChatGPT, Gemini and AI Overviews never opened our site. They opened danangflats.com in 35–48% of answers, and also cited FazWaz, xmetr and dananghomii area pages. What those pages share: one area, "apartments for rent" in the title, the number of homes and typical rent in text near the top, and a page that is quick to read.

What we changed: area pages open with live rents (`website/lib/home-facts.ts`) and show 24 homes instead of all of them; the February 2026 rent ranges are gone; area + bedrooms searches with 5 or more homes have their own indexed address, in the sitemap and `llms.txt`. Check these prompts in Peec again in mid-January 2027.

### Second round (2 Jan 2027)
For prompts that ask for a specific home, a length of stay or an area. The December baselines above still apply; nothing has been measured since.
- **The answer opens the page.** `/apartments` searches now start with the number of homes, the date and the typical rent (`BrowseLead`); before, this was below 24 homes. Descriptions in English and Vietnamese carry the rents too.
- **New indexed searches** (`LANDING_QUERIES`): studio near the beach, 1-bedroom near the beach, villa with a pool, furnished, furnished short-term, one month, six months, and three months under $600. Also "near the beach" per area, where there are 5 or more homes.
- **Ngu Hanh Son:** people still search for the old district. `area=ngu-hanh-son` and typed searches open An Thuong & My An, which also has the name in its title. `area=my-khe` opens Son Tra.
- **No typical rent under a price limit:** the middle rent of homes under $400 only reflects the limit.
- **Six other languages:** the common searches have a natural title of their own in each dictionary; before, they read like filter lists ("Mietwohnungen: Da Nang: Studio, In Strandnähe"). Their descriptions carry the rents. A new entry in `LANDING_QUERIES` needs its English title in all six files. Only the first version of these languages went live around 27 December, so judge their prompts separately and later.
- Check in Peec in mid-January 2027, on the non-branded prompts only.

## Rental-type guides (26 Dec 2026)
Baseline for non-branded prompts, 6–26 December: we were opened in 0–3% of answers about studios, three-month furnished stays and serviced versus standard apartments. AI answers cited a competitor's studio guide (86 citations), a "furnished apartment, long term" guide and several serviced-versus-rental comparisons. No guide of ours covered these, so we added three:
- `/moving-guide/studio-apartments`
- `/moving-guide/one-to-three-month-rentals`
- `/moving-guide/serviced-apartment-or-standard-rental`

Text: `website/app/lib/living-guide-rentals.ts` and `guide-vi/f.ts`. Live figures: `website/lib/guide-facts.ts`, shown under the short answer, in the Markdown twin and in `llms-full.txt`. Check these prompts again in mid-January 2027.

Still open: "which areas have the best internet and cafés" (0% on six prompts). Rivals win with named cafés and coworking spaces, so deepen `/moving-guide/remote-work` with places someone has checked.

About 80% of listings don't state a minimum lease. Never write that every listing shows one.

## Neighbourhood questions (26 Dec 2026)
Baseline, 13–26 December, topic "Neighbourhood guides", non-branded: ChatGPT opened our site in 2.5% of answers, dananghomii.com in 47%, alice-rentals.com in 35%. Our most-opened page there was `/areas`, not `/moving-guide/neighbourhoods` (since October: 24 openings in all engines, mostly for prompts that name us).

Why, as far as we can tell:
- Links (measured): the home page and `/areas` did not link to the guide at all. Now they do.
- Content (likely): rivals compare areas in a table and cover flooding, noise and ward names. We had about 1,700 words of general description.
- Search engines (partly known): Google has the page, because AI Overviews and Gemini opened it. ChatGPT opened it once. Without Search Console and Bing data we can't see how it ranks.

What we did: `/moving-guide/neighbourhoods` opens with live rents and the share of homes within a ten-minute walk of the beach (`areasCompared` in `website/lib/guide-facts.ts`), then compares areas, An Thuong and Son Tra, flooding and wards. `/areas` shows the same live table. `/moving-guide/new-ward-names` has the full ward table from Resolution 1659/NQ-UBTVQH15.

"An Thuong vs Son Tra" has no page of its own on purpose: it is a section (`#an-thuong-vs-son-tra`). For the two prompts that ask for it, ChatGPT opened general area guides 17–18 times and Alice's dedicated page 13 times. Reconsider if the section is still not opened by the end of January 2027.

Flooding: only repeat what a dated report says. The five we read don't name An Thuong or My An; never turn that into "doesn't flood".

## Google Search Console (connected, first read 27 Dec 2026)
- 26 September to 25 December: 32 clicks, 2,080 impressions, average position 6.9. Impressions rose sharply from about 5 December.
- Google names only 58 searches, with few impressions each. They are mostly area names (Hoa Xuan, FPT City, Hai Chau) and cost of living, not "apartments for rent".
- Cost of living and "where to live" searches show us around position 45 to 55; Hoa Xuan and FPT City around 5 to 11.
- Pages: about 1,340 indexed, 546 not. Of those, 344 are found but not yet visited and 191 are visited but not indexed.
- The sitemap was submitted on 27 December. Compare in mid-January 2027. Keep the Google record in the DNS: removing it ends the access.
- Bing Webmaster Tools: connected 27 December through Search Console, sitemap submitted. Searches show from about 29 December. It also has an "AI Performance" report (beta).

### Second read, 2 Jan 2027 (1 October to 31 December)
- 52 clicks, 2,550 impressions; 37 of the clicks in the last 28 days. Small numbers: don't read much into one page.
- **Google's AI features gave 29 of the 52 clicks** and 1,230 impressions (Performance → Generative AI).
- **Google knows one external link** to the site. This is why broad searches ("apartment for rent da nang", "house for rent da nang") show us at position 60 to 100. More pages won't fix that.
- Where we are close (position 4 to 11): FPT City, Hoa Xuan, Hoa Hai, buildings (Le Aquarel Suites, Mia Plaza), `?max_lease_months=3` (4 clicks from 39 impressions), and German and French search pages.
- Indexed: 2,190, up from 1,340. Not indexed: 407, of which 262 not yet visited, 107 visited but left out and 26 removed listings (normal).
- Done: FPT City and Hoa Xuan come first in the names of their areas; six buildings with 7 or more homes have a page (`BUILDINGS` in `website/lib/apartment-search-params.ts`).

### Ranking in Google: how we work (2 Jan 2027)
Read: Google's SEO starter guide, its guide to AI features in Search, its title and filter-page guides; Semrush and Ahrefs summaries on new sites. Google says ranking in its AI answers is the same work as ranking in Search.
1. **Be indexed.** A page that isn't indexed can't rank. Watch the 344 pages found but not visited and the 191 visited but not indexed.
2. **One clear page per search**, with a title that says what it is. Don't make a page for every wording: Google treats that as spam. Add to `LANDING_QUERIES` or `BUILDINGS` only when Search Console shows people search for it and there are enough homes.
3. **Link to the pages that should rank**, with words that say what they are.
4. **Improve what is already close** (positions 4 to 20 in Search Console) before writing new pages.
5. **Links from other sites.** The slowest and most important part for a new site; see `docs/outreach-drafts.md`. Semrush expects 4 to 12 months before a new site moves much.

Done on 2 January:
- Listing titles use the home's own name, with its street or building. Before, 1,100 of 1,516 listings shared a title with another ("1BR apartment for rent in An Thuong & My An, Da Nang – $500/month"), which Google's title guide warns against.
- Every listing links to its area and bedrooms page by name. Before, the link said only "See all 272".
- Checked 161 pages and 60 listings from the sitemap: no broken pages, wrong canonicals or missing headings.

## Rules for new content
Any copy that describes us (service, listings, fees, trust) follows `docs/WRITING-STYLE.md`.

1. Open with a short answer that can be quoted on its own (`website/app/lib/guide-answers.ts`).
2. Prefer numbers only we have: live asking rents (`website/lib/area-rents.ts`), with sample size and date.
3. Deepen an existing page instead of adding a near-duplicate. Peec proposes many briefs on the same topic.
4. Never claim checks, reviews or services we don't have.
5. One language per HTML response. Main pages have an address per language: `/areas` (English), `/vi/areas` (Vietnamese), `/ko/areas` and so on, linked with hreflang. `<T>` picks the language from the address, on the server too. See "Languages" below.
6. Guides' Vietnamese text is matched by block position (`app/lib/guide-vi/`): add to both when inserting blocks.
7. Dates: each guide has `published` (from git, never change it) and `updated` (bump only when the text really changes). They feed `<time>`, `article:published_time` / `article:modified_time` and the Article JSON-LD.
8. Year in titles: time-sensitive guides use `{year}` in the title (EN and VI); it is filled from `updated`. **Each January, review those guides** (cost of living, best areas, visas, daily life, renting as a foreigner, where to find rentals, first-month budget, utility bills, studio apartments, one to three-month rentals) and bump `updated` so the title moves to the new year. Don't hard-code a year. Reviewed on 30 December 2026: facts checked and corrected, dates left in 2026. On 1 January 2027, `updated` was moved to 2027 on every guide with `{year}`, so the titles say 2027.
9. Guides carry the byline "Benji" (`GUIDE_AUTHOR` in `website/lib/seo.ts`), shown on the page and as the Article's `Person` author. Approved 26 Dec 2026 for the guides and `/why-us`: first name only, no surname, photo, contact or biography facts unless Benji supplies them.
10. Every content image needs real alt text; purely decorative ones get `alt="" role="presentation"`.

## Technical state
- Markdown twins: all guides, landlord pages, `/`, `/avoid-scams`, `/how-it-works`, `/faq`.
- Listings, area pages and `/apartments` searches have Markdown twins too (`.md`, or `Accept: text/markdown`; `website/lib/listing-markdown.ts`). When a listing or area page shows a new fact, add it there.
- `/apartments` and area pages carry an `ItemList` of the homes shown. "Listings last updated" and `dateModified` use the last day a listing was posted or confirmed, never the build time.
- Map data and map code load when the map is near the screen; PostHog loads after the page (visitors who leave before that are not counted); login code loads only for signed-in partners and admins.
- `llms.txt` follows the standard layout; `llms-full.txt` has all guides.
- IndexNow tells Bing, not Google, about new, changed and removed pages every six hours (`scripts/run/indexnow.mjs`, `.github/workflows/indexnow.yml`). It reads the live sitemap, so only public addresses are sent.
- Not doing: a Universal Commerce Protocol profile (we have no checkout), `sameAs` links (no official social profiles yet; fill `SOCIAL_PROFILES` in `website/lib/seo.ts` when we do), a reviews page (no real reviews yet).

## Languages
- Eight languages: English, Vietnamese, Korean, Russian, Chinese, French, German, Spanish. `website/lib/i18n.ts` lists which pages have which address.
- Vietnamese sits next to the English in the code (`<T en vi>`). `app/vi/**` re-exports the English page and only sets the Vietnamese title and description.
- The other six are dictionaries, `website/lib/lang/<lang>.ts`, looked up by the English text; `{0}` stands for a part that changes. `app/[lang]/**` re-exports the English pages. **Changing an English text means changing its key in all six files**, or those pages show English for it.
- To list what is missing: build and start with `LOG_MISSING_TEXT=1`, open the pages and look for `MISSING` in the output. Then bump `MORE_LANGS_UPDATED` in `website/lib/sitemaps.ts`.
- To add a page: add its path in `i18n.ts`, then `app/vi/<path>/page.tsx` and `app/[lang]/<path>/page.tsx`. Sitemap, hreflang, links (`@/components/Link`) and the language menu follow.
- Guides are in English and Vietnamese only. Listing pages open in the six languages, but the English address is the canonical one, because titles and descriptions are the agent's English text.
- The search box reads English and Vietnamese. In the other languages the filters do the same work.
- Landlord pages have their own Vietnamese addresses under `/chu-nha`.
- The default language follows the browser and the visitor's own choice, not the country: in 30 days, 97 of 120 visitors in Vietnam had a non-Vietnamese browser and 22 of those switched to English.
- The six translations of 27 December 2026 were written by AI and still need a check by a native speaker.
- Area texts in the database are English; Vietnamese is in `website/lib/area-vi.ts`.

## Which page answers which rent search (27 Dec 2026)
One page per search, so our own pages don't compete:
- "apartments for rent Da Nang" → `/apartments`; an area → its `/areas/...` page; area + bedrooms → `/apartments?area=…&bedrooms=…`.
- "house / villa for rent" → `/apartments?type=house` and `?type=villa`, plus each area with 5 or more homes (`AREA_TYPE_QUERIES`).
- "short term rent", "monthly rental" → `/apartments?max_lease_months=3` (homes whose post states a minimum of three months or less: 154 on 27 December, of which 9 accept one month), plus areas with 5 or more. The guide `one-to-three-month-rentals` answers "how", the list page answers "which".
- No page for serviced apartments: only 6 homes.
Before this, none of these had rent figures except by bedrooms, and short-term had no page. Check in Search Console in mid-January 2027.

## Renting questions: houses, short or long lease (27 Dec 2026)
Baseline, 13 to 27 December, answers that name us: "house for rent for a family, long term", "villa with a pool, monthly", "house in Hoi An long term", "is a 3 month lease possible", "3 months with $600" and "Airbnb or local rental" 0 of 12 each; "typical lease terms" 0 of 44; "which websites list long-term rentals" 3 of 12. No guide covered houses or compared lease lengths, so we added two:
- `/moving-guide/rent-a-house`: live rents by bedrooms for houses and villas.
- `/moving-guide/short-term-or-long-term-rental`: how many homes state each minimum lease. It has no rents by lease length on purpose: the groups differ in size and type, so the numbers would mislead.

`/apartments` pages link to the matching guide (`GUIDES` in `BrowseFacts.tsx`). The six-month and one-to-three-month guides stay the detailed answers for those lengths. Vietnamese text: `guide-vi/g.ts`. Check these prompts in mid-January 2027.

## Search links (26 Dec 2026)
- `/apartments` reads its filters from the address (`area`, `bedrooms`, `type`, `max_price`, `has=pets,pool`, …; `website/lib/apartment-search-params.ts`). Only common searches (`LANDING_QUERIES`) are indexed on their own; other combinations point to the area page or `/apartments`.
- `/api/listings`, `/openapi.json`, `/llms.txt` and `/for-ai` use the same filters and explain who contacts the renter after a request.
- `/mcp` lets people search our homes inside ChatGPT and Claude (`website/lib/mcp-server.ts`). It shares its search with `/api/listings` (`website/lib/listing-search.ts`).

## What the 26 Dec 2026 check found
- Google AI Overviews: we fell from 6.3% of answers (6–15 Dec) to 2.2% (16–25 Dec). Likely a Google ranking change (core update from 2 Dec); similar small sites fell too.
- ChatGPT, 12–25 Dec: we are named in 4.2% of answers, retrieved in 22%. Alice Rentals is named in 25.6%. Rivals appear as map cards with Google reviews.
- `/moving-guide/where-to-find-rentals` was our most retrieved page and never named us. Now it does.
- Do not publish "typical deposit" from our listings: almost every row says 1 month, which looks like a default.

## Peec actions done (30 Dec 2026)
- `/moving-guide/lease-and-deposit`: what a written lease must contain and when either side may end it early (Housing Law 27/2023/QH15, Articles 163 and 172, read in full), plus answers on "is my contract binding" and "typical lease terms".
- `/moving-guide/where-to-find-rentals`: questions to ask an agent or matching service, furnished searches, who arranges viewings. "Most people combine two" had no source, so it is now advice.
- Guide bylines say who Benji is and link to `/why-us`.
- `llms.txt`: Peec asked again for a title and link sections. The title was there; "Search links" also held text. Sections now hold only links. If Peec still reports it, the checker is wrong.
- `/.well-known/poppy.json` (Personal Agent Protocol 1.0) points agents to the site, `/mcp` and `/openapi.json`.
- No new guide for the "finding an apartment", "scams" and "neighbourhood" briefs: existing guides answer them.
- Open: a Korean guide on monthly rent and first costs (low impact; guides are in English and Vietnamese only).

## Peec briefs handled by deepening existing guides (20 Dec 2026)
- "Finding and securing rental housing" → `/moving-guide/where-to-find-rentals` (routes by stay length, matching service vs searching yourself, monthly/scam-free FAQs).
- "Choosing where to live" → `/moving-guide/neighbourhoods` (An Thuong vs Son Tra, river vs beach, street-level checks, FAQ).
- "Landlord responsibilities" → `/moving-guide/lease-and-deposit` (documents to ask for, landlord duties with legal references, renter requirements, FAQ).
- Property-management briefs: skipped then, covered on 22 Dec (below).

## Peec page actions done (22 Dec 2026)
- Renter guides: `temporary-residence-registration`, `rental-deposit-refund`, `daily-life` (steps, checks, sources, FAQs, clearer headings).
- Landlord guides: pricing, lease, registration and tax. Landlord sections now support `faq` (with FAQPage JSON-LD) and `links` for sources.
- The four property-management briefs share one guide, `/landlords/guides/property-management-in-da-nang` (VI: `/chu-nha/huong-dan/quan-ly-can-ho-cho-thue-da-nang`). It says our part ends at signing.
- Not done on purpose: customer reviews, "verified" claims, same-day viewing promises, scam FAQs on unrelated pages.

## Legal facts to re-check (used in guides)
- Rental tax threshold: 1 billion ₫/year from 2026 (Decree 141/2026, which replaced the 500 million ₫ in Decree 68/2026).
- Residence declaration: 12 hours, 24 in remote areas; Circular 87/2026/TT-BCA; fines in Decree 282/2025.
- Electricity: five household price steps from 1 November 2026 (1,901–3,844 ₫/kWh before VAT); tenants' prices in Circular 60/2025/TT-BCT; fines of 20–30 million ₫ for overcharging tenants in Decree 133/2026. Used in the rental-type guides.
- Lease contents and early ending: Housing Law 27/2023/QH15, Articles 163 and 172. Used in the lease guide.
- Visas: 45-day exemptions end 14 March 2028 (Resolution 44/NQ-CP) and 14 August 2028 (Resolution 229/NQ-CP, tourism); e-visa $25 / $50, up to 90 days. Used in the visa guide.
- Riding licence: only 1968-convention international permits count. Used in the daily life guide.
- Property management fees: published by companies, read December 2026. No official rate.

## Open, needs a person
- Off-site mentions: see `docs/outreach-drafts.md`. This is the biggest lever for non-branded visibility.
- "Verified" wording: imported listings come from public posts. Either write down what we really check, or soften the wording.
- Property management: AI answers ask about it; we don't offer it, but have an owner guide on it. Decide whether to offer it.
- Google Business Profile: only if we meet customers in person; Google excludes lead-generation businesses.

## Claims about listings

Listings are imported from public posts. Do not call them "verified". Describe them per `WRITING-STYLE.md` (30-day auto take-down, availability re-checked on request). Say what happens: we ask the agent if the home is still free when someone asks about it.

Imports fill in "no agency fee" and "1 month deposit" when a post says nothing. `website/lib/data.ts` treats those two values as not stated unless the home is from a partner account, and the page says "Ask the agent". Never write that every listing shows its fee, deposit or minimum lease (977 of 1,199 had no minimum lease on 26 Dec 2026). The "Partner account" badge (formerly "Verified seller") is only for realtors flagged `verified`, meaning they claimed their account.
