# Da Nang Expat Rentals

- **Who can see what:** follow `docs/ACCESS-RULES.md` for every table, column, server action, route and upload.
  Everything starts private. After changing any of these, run `npm run check-access`; it must pass.
- **Text people read:** follow `docs/WRITING-STYLE.md`.
- **Database changes:** a new numbered file in `supabase/`, run with `node scripts/run/run-sql.mjs supabase/<file>.sql`.
- **This repository is public.** Never commit secrets, contact details or scraped data.
- **Deploys cost build time.** Every push to main builds each app that changed (`scripts/vercel-unchanged.sh`), so push finished work, not every small step.
