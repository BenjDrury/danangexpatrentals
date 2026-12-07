<wizard-report>
# PostHog post-wizard report

The wizard has completed a full PostHog integration for the Da Nang Expat Rentals **partner-website** — a Next.js 15 App Router application used by property partners to manage listings, contacts, deals, and social publishing.

**What was added:**

- **`instrumentation-client.ts`** — Client-side PostHog initialisation using the `instrumentation-client` pattern (Next.js 15.3+). Routes traffic through a reverse proxy at `/ingest` to avoid ad-blockers. Exception autocapture is enabled.
- **`next.config.ts`** — EU reverse proxy rewrites (`/ingest/static/*`, `/ingest/array/*`, `/ingest/*` → `eu-assets.i.posthog.com` / `eu.i.posthog.com`). `skipTrailingSlashRedirect: true` added.
- **`lib/posthog-server.ts`** — Singleton `getPostHogClient()` for server-side tracking with `flushAt: 1, flushInterval: 0` to guarantee events send before serverless handlers exit.
- **`components/AppProviders.tsx`** — `posthog.identify()` on mount for already-logged-in users (synchronises Supabase session with PostHog distinct ID).
- **`app/login/page.tsx`** — `posthog.identify(userId, { email })` after successful `signInWithPassword`.
- **`components/SignOutButton.tsx`** — `posthog.reset()` before `supabase.auth.signOut()`.
- **`.env.local`** — `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` written.
- **`package.json`** — `posthog-js` and `posthog-node` added to dependencies.

## Events instrumented

| Event name | Description | File |
|---|---|---|
| `listing_created` | A partner successfully creates a new property listing. | `app/(studio)/listings/actions.ts` |
| `listing_submitted_for_review` | A partner submits a draft listing to go live for admin review. | `app/(studio)/listings/[id]/StatusToggle.tsx` |
| `listing_approved` | An admin approves a pending-review listing to make it available. | `app/(studio)/listings/[id]/StatusToggle.tsx` |
| `listing_deleted` | A partner hard-deletes a listing and its photos. | `app/(studio)/listings/actions.ts` |
| `listing_bumped` | A partner bumps a listing to refresh its sort position. | `app/(studio)/listings/[id]/PostComposer.tsx` |
| `listing_validity_confirmed` | A partner confirms whether a listing is still available, reserved, or rented. | `app/(studio)/HomeView.tsx` |
| `contact_created` | A partner creates a new contact/lead record, optionally linked to a listing. | `app/(studio)/contacts/actions.ts` |
| `contact_deleted` | A partner deletes a contact and unlinks their deals. | `app/(studio)/contacts/actions.ts` |
| `deal_contact_connected` | A partner links a contact to a listing, creating a deal pipeline entry. | `app/(studio)/listings/actions.ts` |
| `post_draft_saved` | A partner saves a social-media post draft caption for a listing. | `app/(studio)/listings/[id]/PostComposer.tsx` |
| `team_member_invited` | A partner or admin generates an invite link for a new team member. | `app/(studio)/settings/SettingsView.tsx` |
| `team_invite_accepted` | A new team member accepts their invite and joins the studio. | `app/invite/[token]/InviteAcceptView.tsx` |
| `facebook_integration_connected` | A partner successfully completes the Facebook OAuth flow and connects their Page. | `app/api/integrations/facebook/callback/route.ts` |
| `facebook_integration_disconnected` | A partner disconnects their Facebook Page integration. | `app/(studio)/settings/SettingsView.tsx` |

## Next steps

We've built a dashboard and five insights to keep an eye on key partner behaviors:

- **Dashboard:** [Analytics basics (wizard)](https://eu.posthog.com/project/232806/dashboard/849970)
- **Listing pipeline funnel** — `listing_created` → `listing_submitted_for_review` → `listing_approved`: [View insight](https://eu.posthog.com/project/232806/insights/gaqO3Cxg)
- **Listings created per week** — weekly inventory creation trend: [View insight](https://eu.posthog.com/project/232806/insights/9gl3m62u)
- **Contacts and deals over time** — CRM growth (`contact_created` + `deal_contact_connected`): [View insight](https://eu.posthog.com/project/232806/insights/mrcdsfcc)
- **Listing engagement actions** — `listing_bumped` + `post_draft_saved` + `listing_validity_confirmed` stacked: [View insight](https://eu.posthog.com/project/232806/insights/qqBcgjlp)
- **Team invitations and acceptances** — `team_member_invited` vs `team_invite_accepted`: [View insight](https://eu.posthog.com/project/232806/insights/ptA88Wcx)

## Verify before merging

- [ ] Run `npm install` from the monorepo root (`/Users/benjamin/Documents/Code/danangexpatrentals/`) to install `posthog-js` and `posthog-node`.
- [ ] Run a full production build (`npm run build --workspace=partner-website`) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` to `.env.example` and any monorepo bootstrap scripts so collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify.
- [ ] Confirm the returning-visitor path also calls `identify` — the `AppProviders` mount effect handles this, but verify it fires correctly when refreshing protected pages behind Supabase auth.
- [ ] Supabase is detected as a connected data source. Run `npx @posthog/wizard warehouse` to connect it to PostHog's data warehouse for SQL-level analytics over your raw tables.

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
