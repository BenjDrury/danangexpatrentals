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

## Rules for new content
Any copy that describes us (service, listings, fees, trust) follows `docs/WRITING-STYLE.md`.

1. Open with a short answer that can be quoted on its own (`website/app/lib/guide-answers.ts`).
2. Prefer numbers only we have: live asking rents (`website/lib/area-rents.ts`), with sample size and date.
3. Deepen an existing page instead of adding a near-duplicate. Peec proposes many briefs on the same topic.
4. Never claim checks, reviews or services we don't have.
5. One language per HTML response. The server renders English; `<T>` swaps to Vietnamese in the browser.
6. Guides' Vietnamese text is matched by block position (`app/lib/guide-vi/`): add to both when inserting blocks.
7. Dates: each guide has `published` (from git, never change it) and `updated` (bump only when the text really changes). They feed `<time>`, `article:published_time` / `article:modified_time` and the Article JSON-LD.
8. Year in titles: time-sensitive guides use `{year}` in the title (EN and VI); it is filled from `updated`. **Each January, review those guides** (cost of living, best areas, visas, daily life, renting as a foreigner, where to find rentals, first-month budget, utility bills) and bump `updated` so the title moves to the new year. Don't hard-code a year.
9. Every content image needs real alt text; purely decorative ones get `alt="" role="presentation"`.

## Technical state
- Markdown twins: all guides, landlord pages, `/`, `/avoid-scams`, `/how-it-works`, `/faq`.
- `llms.txt` follows the standard layout; `llms-full.txt` has all guides.
- Not doing: a Universal Commerce Protocol profile (we have no checkout), `sameAs` links (no official social profiles yet; fill `SOCIAL_PROFILES` in `website/lib/seo.ts` when we do), a reviews page (no real reviews yet).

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
- Property management fees: published by companies, read December 2026. No official rate.

## Open, needs a person
- Off-site mentions: see `docs/outreach-drafts.md`. This is the biggest lever for non-branded visibility.
- "Verified" wording: imported listings come from public posts. Either write down what we really check, or soften the wording.
- Property management: AI answers ask about it; we don't offer it, but have an owner guide on it. Decide whether to offer it.

## Claims about listings

Listings are imported from public posts. Do not call them "verified". Describe them per `WRITING-STYLE.md` (30-day auto take-down, availability re-checked on request). Say what happens: availability is confirmed with the agent when someone asks about a home. The "Partner account" badge (formerly "Verified seller") is only for realtors flagged `verified`, meaning they claimed their account.
