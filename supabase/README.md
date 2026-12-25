# Supabase migrations & seed

Run these in the **Supabase SQL Editor** in order (or via `scripts` / `psql` with `SUPABASE_DB_URI`):

Numbered files in this folder (`01` … `25`). Notable recent:

- **14-listing-validity.sql** — `last_validity_check` for public freshness
- **15-partner-integrations.sql** — partner OAuth / integrations
- **16-listing-status-approval.sql** — `pending_review`, default status `draft`, `live_requested_at`, partner cannot set `available` (trigger)
- **19-facebook-groups.sql** — Facebook group catalog + per-company selections
- **25-facebook-groups-defaults.sql** — seed three default groups for Promote overlay
- **26-listing-facebook-posts.sql** — per-listing Facebook Page/group publish history + `last_facebook_posted_at`
- **49-scraped-posts-facebook-history.sql** — a scraped listing's source post counts as its Facebook history (trigger + backfill)
- **60-realtor-qol.sql** — `apartments.lease_ends_on` (relist reminders), `partner_lead_alerts.only_fitting`, `ai_usage` ledger for Partner Studio AI caps
- **70-access-rules.sql**, **72-close-public-tables.sql** — who can see what: visitors read `public_listings`, realtors only their own company, everything new starts closed. Rules: `docs/ACCESS-RULES.md`
- **76-approve-introductions.sql** — `renter_intro_requests.approved_at` / `approved_by`: an approved realtor sees that renter's contact
- **77-realtor-answers.sql** — `customer_listings.realtor_answer` / `_note` / `_at`: what the realtor said about a home, set in the admin inbox

Use the same Supabase project for the main website, admin-website, and partner-website.
