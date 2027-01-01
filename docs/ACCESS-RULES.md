# Who can see what

The rules for every table, page and server action. The list the computer checks is
[`scripts/lib/access-rules.mjs`](../scripts/lib/access-rules.mjs). If this page and that list disagree, fix one of them.

```bash
npm run check-access
```

This compares the live database and the code with the rules. It changes nothing. Run it after every new
table, column, function, server action or route.

## The people

| Who | Sees |
|---|---|
| **Visitor** | Live listings, area guides, open renter requests as rough facts (see below), and each realtor's name, picture, badge and number of listings. |
| **Renter with an account** | The same, plus their own requests and their own chats with realtors. |
| **Realtor** | Their own company, listings (with how often each was viewed), contacts and team. A renter's contact details only when the renter sends them in a chat, when the admin approved an introduction, or when the renter asked about one of their listings and left no email, so no chat reaches them. Never once the request is closed. Their company's chats, without the renter's email. |
| **Admin** | Everything. |
| **Our server** | Everything. It uses the all-access key (`SUPABASE_SERVICE_ROLE_KEY`). |

## Never public

- Phone numbers, WhatsApp, Zalo and email of renters, realtors and owners.
- Messages, requests as renters wrote them, tasks and our notes about people or companies.
- Private notes on a listing, why it was turned down, when its lease ends, and how often it was viewed.
- Drafts and listings waiting for approval.
- Links that sign someone in. They go only to that person's own mailbox, never back to whoever asked for one.

The link to the original Facebook post is a source credit. Visitors get it for one listing at a time
(`public_listing_source`), and never for a realtor who has claimed their account.

Hiding something in the page is not enough. If the browser receives it, it is public.

## The three layers

1. **Database.** Everything starts closed. Visitors read listings only from the view `public_listings`, which
   names each public column. Realtors and admins are limited by row rules (`my_company_id()`, `is_admin()`).
2. **Server code.** Every server action, route and loader checks the login itself: `requireAdmin()`,
   `requirePartner()` or `requireStudioCompany()`. A layout or the middleware does not count, because actions can be
   called without them.
3. **What we send to the browser.** Pass a client component only the fields it shows, never a whole row.

## Adding something

**A table.** Turn on row level security, write its rules, grant only what is needed, and add it to `TABLES`:

```sql
alter table public.things enable row level security;
create policy "Own company things" on public.things for all to authenticated
  using (estate_company_id = (select public.my_company_id()) or (select public.is_admin()))
  with check (estate_company_id = (select public.my_company_id()) or (select public.is_admin()));
grant select, insert, update, delete on public.things to authenticated;
grant all on public.things to service_role;
```

**Which listings are public.** `public_listings` decides (supabase/79-only-strong-listings.sql): all available listings of
realtors who have logged in and listings we added by hand; for everyone else only strong listings from realtors with 5 or
more. The rest stay in `apartments` untouched.

**A public listing field.** Add the column to the view `public_listings` and to `PUBLIC_COLUMNS`. Until then it is private.

**A column on `estate_companies`.** Signed-in users can read only the columns granted by name. Grant it only if
the realtor may see it, and add it to `estate_companies_lock_columns()` if they may change it.

**A database function.** It starts closed. Grant it to the people who need it and add it to the list. If it is
`security definer`, set `search_path` and check who is asking inside it.

**A server action or route.** Check the login first, then use the company from that session, never an id from the
browser. When a query uses the all-access key, filter by that company yourself: row rules do not apply to it.
If it is open on purpose, add it to `NO_LOGIN_CHECK` with the reason.

**The ChatGPT and Claude tools** (`/mcp`, `website/lib/mcp-server.ts`). Open to everyone, like `/api/listings`. They
return only fields the site already shows, and send a renter's details only through `/api/requests`, with the renter's
consent. Never add a tool that reads requests, contacts or accounts.

**The chat** (supabase/83-chat.sql). One chat per renter email and company. A renter is known by the email they confirmed,
never by a phone number or customer record, because anyone can type someone else's number into a form. Messages are read
and written only through the chat functions or our server. The live channel (`chat:<topic>`) is open to anyone who knows
its random name, so it carries no text, only the signal to load again. Realtors cannot send contact details
(`findContact` in `types/lib/chat.ts`); renters are asked first.

**Writing to a renter first** (`partner-website/lib/request-match.ts`, supabase/90-one-first-message.sql). A realtor picks
1 to 5 of their live homes that are close to the request in area, price and bedrooms. The server checks them again and writes
the message. The database refuses a second one until the renter answers. Realtors see the rough price and bedrooms of the
homes a renter asked about, never which homes. Only renters who asked about the realtor's own home can be
written to freely; those we introduced get the same first message.

**Admins on the renter pages** (`/messages/view-as`, supabase/94-admin-view-renter.sql). An admin picks a renter and sees
their messages and requests as they do. View-only: nothing is marked as read, and the functions that write know only the
renter's own login. The cookie with the chosen email does nothing without an admin login.

**Viewings in the chat** (supabase/88-chat-viewings.sql). A realtor suggests times for a home of their own company; only the
renter of that chat confirms or declines; both can cancel. The meeting place follows the rule for realtors' messages: no
contact details. The calendar file (`/api/viewings/[id]` in both apps) needs the login of someone in that chat.

**The public list of open requests** (`/landlords/renter-requests`, `/chu-nha/khach-tim-nha`). It shows only facts we work
out ourselves: area, move-in month, a range for the stay, a price range and bedrooms (`partner-website/lib/open-request.ts`).
Never the renter's words, an id, an exact date or a contact detail: people type names and family details into every field.
Renters who stopped messages from realtors are left out.

**Leads in the contacts** (supabase/89-leads-in-contacts.sql). Every chat has one contact at that company, with a status.
It is called after the home asked about, or what the renter looks for, and never gets their name, email or number from us.
Only that company and the admin see it. Renters do not see the status.

**Translations in the chat** (supabase/85-chat-translations.sql, `partner-website/lib/chat-translate.ts`). Only someone in
the chat can have a message translated, and only one from the other side. OpenAI gets that one text and nothing about who
wrote it. The text is untrusted: the model has no tools and no other data, and its answer is refused when it holds a
link or contact detail that the message does not have. Always show it as plain text.

**Platform performance** (supabase/92-platform-days.sql, 95-platform-ai-questions.sql). Every realtor sees the same daily totals for the whole site: visits,
homes viewed, the share of partner accounts, and how often ChatGPT cites the site when asked about finding a home. Never numbers of one other realtor or home.

**Limits** (supabase/91-limits.sql, tested by `scripts/run/test-limits.mjs`). Anything a visitor or realtor can trigger that
costs money, sends email or fills storage needs a limit in the database, not only in the app. A paid AI call first sets its
highest cost aside (`ai_reserve`).

**A file upload.** Realtors write only inside `apartments/<their company id>/`. A file opens for anyone who has its
address, so never store private documents in these buckets.
