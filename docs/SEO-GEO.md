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
1. Open with a short answer that can be quoted on its own (`website/app/lib/guide-answers.ts`).
2. Prefer numbers only we have: live asking rents (`website/lib/area-rents.ts`), with sample size and date.
3. Deepen an existing page instead of adding a near-duplicate. Peec proposes many briefs on the same topic.
4. Never claim checks, reviews or services we don't have.
5. One language per HTML response. The server renders English; `<T>` swaps to Vietnamese in the browser.
6. Guides' Vietnamese text is matched by block position (`app/lib/guide-vi/`): add to both when inserting blocks.

## Technical state
- Markdown twins: all guides, landlord pages, `/`, `/avoid-scams`, `/how-it-works`, `/faq`.
- `llms.txt` follows the standard layout; `llms-full.txt` has all guides.
- Not doing: a Universal Commerce Protocol profile (we have no checkout), `sameAs` links (no official social profiles yet; fill `SOCIAL_PROFILES` in `website/lib/seo.ts` when we do), a reviews page (no real reviews yet).

## Open, needs a person
- Off-site mentions: see `docs/outreach-drafts.md`. This is the biggest lever for non-branded visibility.
- "Verified" wording: imported listings come from public posts. Either write down what we really check, or soften the wording.
- Property management: AI answers ask about it; we don't offer it. Decide whether to.

## Claims about listings

Listings are imported from public posts and are not checked in advance. Do not call them "verified". Say what happens: availability is confirmed with the agent when someone asks about a home. The "Verified seller" badge is only for realtors flagged `verified`.
