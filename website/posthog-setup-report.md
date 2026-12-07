<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog into the Da Nang Expat Rentals website (Next.js 15, App Router). PostHog is initialized client-side via `instrumentation-client.ts` with a reverse proxy through `/ingest` to avoid ad-blockers, and server-side via `posthog-node` for the lead submission action. Six events are captured across the full lead-generation funnel — from apartment browsing through CTA clicks to concierge form conversion.

| Event name | Description | File |
|---|---|---|
| `lead_submitted` | User successfully submitted the concierge form | `app/components/ConciergeForm.tsx` |
| `lead_submit_failed` | Concierge form submission failed with an error | `app/components/ConciergeForm.tsx` |
| `lead_submitted_server` | Server-side confirmation that a lead was saved and notification sent | `app/actions/lead.ts` |
| `apartment_inquiry_clicked` | User clicked "Inquire about this apartment" on an apartment detail page | `app/components/area/ApartmentInquiryLink.tsx` |
| `area_cta_clicked` | User clicked "Get apartment matches" from the sticky area CTA bar | `app/components/area/StickyAreaCta.tsx` |
| `whatsapp_cta_clicked` | User clicked "Chat on WhatsApp" from the sticky area CTA bar | `app/components/area/StickyAreaCta.tsx` |

### Files created

- `instrumentation-client.ts` — Client-side PostHog init (reverse proxy at `/ingest`, EU host, exception capture enabled)
- `app/lib/posthog-server.ts` — Server-side `posthog-node` client factory (`flushAt: 1`, `flushInterval: 0` for short-lived server actions)
- `app/components/area/ApartmentInquiryLink.tsx` — Client wrapper component for the apartment detail inquiry button

### Files modified

- `next.config.ts` — Added `/ingest/*` reverse proxy rewrites to `eu.i.posthog.com` and `eu-assets.i.posthog.com`; added `skipTrailingSlashRedirect: true`
- `app/components/ConciergeForm.tsx` — Wrapped server action to capture `lead_submitted` / `lead_submit_failed` after the action resolves; no PII sent (budget, area, stay length only)
- `app/components/area/StickyAreaCta.tsx` — Added `onClick` handlers on both CTAs for `area_cta_clicked` and `whatsapp_cta_clicked`
- `app/actions/lead.ts` — Added server-side `lead_submitted_server` capture via `posthog-node` after successful Supabase insert
- `app/apartments/[id]/page.tsx` — Replaced static `Link` with `ApartmentInquiryLink` client component
- `package.json` — Added `posthog-js` and `posthog-node` dependencies
- `.env.local` — Added `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- **Dashboard:** [Analytics basics (wizard)](https://eu.posthog.com/project/232806/dashboard/849968)
- [Lead submissions over time (wizard)](https://eu.posthog.com/project/232806/insights/DvuA8Nc5) — daily line chart of concierge form conversions
- [Inquiry-to-lead conversion funnel (wizard)](https://eu.posthog.com/project/232806/insights/gFLVRrvr) — funnel from apartment inquiry click → form submission
- [Area CTA clicks by neighbourhood (wizard)](https://eu.posthog.com/project/232806/insights/NZWRTm22) — which neighbourhoods drive the most sticky-CTA engagement
- [Leads by preferred area (wizard)](https://eu.posthog.com/project/232806/insights/2VKNJvsb) — pie chart of preferred area from form submissions
- [WhatsApp vs form engagement (wizard)](https://eu.posthog.com/project/232806/insights/NPkbNDcV) — weekly comparison of WhatsApp CTA clicks vs form submits

## Verify before merging

- [ ] Run `npm install` from the monorepo root (`/Users/benjamin/Documents/Code/danangexpatrentals/`) to install `posthog-js` and `posthog-node` — the wizard could not install them automatically due to workspace sandbox restrictions.
- [ ] Run a full production build (`npm run build --workspace=website`) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` to `.env.example` and to your Vercel project environment variables so the integration is active in production and collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify in PostHog Error Tracking.
- [ ] This project uses Supabase and Resend as data sources — run `npx @posthog/wizard warehouse` to connect them to PostHog's data warehouse and enrich your analytics with backend data.

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
