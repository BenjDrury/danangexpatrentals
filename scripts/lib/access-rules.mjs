/**
 * Who can see what, as a list the check can compare with the live database (scripts/run/check-access.mjs).
 * The rules in plain words: docs/ACCESS-RULES.md. A table that is not in this list fails the check.
 *
 *   public   everyone, including visitors
 *   company  the realtor's own company, and admins
 *   staff    every realtor, and admins
 *   admin    admins only
 *   self     the signed-in person's own row
 *   server   nobody through the API: only our server code
 */
export const TABLES = {
  activities: "public",
  apartment_types: "public",
  app_settings: "public",
  areas: "public",
  coworking_spaces: "public",
  public_listings: "public",
  public_realtors: "public",

  apartments: "company",
  estate_companies: "company",
  estate_company_facebook_groups: "company",
  estate_company_integrations: "company",
  listing_facebook_posts: "company",
  listing_post_drafts: "company",
  partner_contacts: "company",
  partner_deals: "company",
  partner_invites: "company",

  facebook_groups: "staff",
  profiles: "self",

  admin_tasks: "admin",
  chat_messages: "admin",
  chat_optouts: "admin",
  chats: "admin",
  customer_identities: "admin",
  customer_listings: "admin",
  customers: "admin",
  facebook_posts: "admin",
  language_feedback: "admin",
  lead_communications: "admin",
  lead_email_drafts: "admin",
  leads: "admin",
  mailbox_messages: "admin",
  partner_applications: "admin",
  partner_communications: "admin",
  realtor_status: "admin",
  renter_intro_requests: "admin",
  scrape_raw_posts: "admin",
  scrape_runs: "admin",
  scrape_settings: "admin",
  scrape_sources: "admin",
  studio_feedback: "admin",

  ai_usage: "server",
  chat_translations: "server",
  chat_viewings: "server",
  estate_company_integration_secrets: "server",
  lead_viewing_replies: "server",
  listing_visitors: "server",
  platform_days: "server",
  platform_ai_questions: "server",
  partner_lead_alerts: "server",
  partner_lead_notified: "server",
  renter_login_requests: "server",
  renter_signup_keys: "server",
  signup_allowlist: "server",
  task_reminders: "server",
};

/** Every column a visitor can read about a listing or a realtor. No contacts, no source link, no notes. */
export const PUBLIC_COLUMNS = {
  public_listings: [
    "id", "area_id", "estate_company_id", "title", "description", "price", "price_display", "price_amount",
    "price_currency", "price_usd", "price_vnd", "main_image", "images", "bedrooms", "bathrooms", "size_sqm",
    "features", "available_from", "min_lease_months", "property_type", "deposit_months", "agency_fee_months",
    "utilities_included", "sort_order", "created_at", "updated_at", "status", "public_slug",
    "last_validity_check", "lat", "lng", "location_precision", "review_flagged", "value_score",
  ],
  public_realtors: ["id", "name", "has_logo", "listing_count", "verified", "photo_url"],
};

/** A public table or view must never have a column with one of these in its name. */
export const PRIVATE_NAMES = /phone|whatsapp|zalo|email|facebook|^source_|partner_notes|token|secret|attributes|user_id/i;

/** What the public forms may fill in. */
export const VISITOR_INSERTS = {
  leads: ["id", "email", "whatsapp", "zalo", "preferred_contact", "budget_range", "move_date", "length_of_stay",
    "preferred_area", "apartment_id", "area_id", "notes", "source"],
  partner_applications: ["name", "email", "whatsapp", "company_name", "facebook_page", "role", "areas",
    "inventory_note", "source"],
};

export const VISITOR_FUNCTIONS = [
  "apartment_value_score", "lead_auto_reply_allowed", "log_lead_auto_email", "public_apartment_counts", "public_listing_source",
  "record_listing_view", "record_listings_seen", "search_public_listings", "verified_company_ids",
];

/** Also open to signed-in users. Each checks who is asking, or runs under that person's own table rules. */
export const SIGNED_IN_FUNCTIONS = [
  ...VISITOR_FUNCTIONS,
  "claim_my_company", "expire_stale_customers", "is_admin", "is_staff", "latest_lead_id", "my_company_has_room", "my_company_id",
  "answer_my_viewing", "my_chat_messages", "my_chats", "my_renter_requests", "my_viewing", "norm_phone_id", "realtor_status_label", "renter_asked_listings",
  "send_my_chat_message", "stop_my_chat", "admin_renters", "admin_view_renter",
];

/** Server files that use the all-access key or answer requests without a login check, and why that is right. */
export const NO_LOGIN_CHECK = {
  "admin-website/app/auth/callback/route.ts": "Finishes a login.",
  "admin-website/app/login/actions.ts": "The login form.",
  "admin-website/lib/supabase/server.ts": "Creates the client.",
  "admin-website/lib/email/ai-outreach.ts": "Callers check for an admin.",
  "partner-website/app/alerts/unsubscribe/page.tsx": "Needs the secret token from the email.",
  "partner-website/app/api/chat-alert/route.ts": "Takes only a message's id, emails the other side of that chat at most once per unread batch, and always gives the same answer.",
  "partner-website/app/api/chat-translate/route.ts": "Checks the renter's own login token; the database then checks that the message is in their chat.",
  "partner-website/app/api/lead-alert/route.ts": "Takes only a request's id, emails that listing's realtor once, and always gives the same answer.",
  "partner-website/app/api/open-requests/route.ts": "Public on purpose: only the rough facts lib/open-request.ts lets through.",
  "partner-website/app/api/renter-login-link/route.ts": "Same answer for every address; limited in the database.",
  "partner-website/app/auth/callback/route.ts": "Finishes a login.",
  "partner-website/app/chat/stop/page.tsx": "Needs the secret token from the renter's email.",
  "partner-website/app/invite/[token]/actions.ts": "Needs the invite's token, and refuses accounts already in use.",
  "partner-website/app/login/actions.ts": "The login form.",
  "partner-website/app/q/[token]/actions.ts": "Needs the signed token from the email.",
  "partner-website/app/reminders/unsubscribe/page.tsx": "Needs the secret token from the email.",
  "partner-website/lib/ai/usage.ts": "Only counts usage. Callers check the login.",
  "partner-website/lib/chat-email.ts": "Runs after a chat message; the database decides if an email is due, and it goes only to the people in that chat.",
  "partner-website/lib/chat-translate.ts": "Callers check the login and pass that person; the database checks that the message is in their chat.",
  "partner-website/lib/data/chats.ts": "Callers check the login and pass that person's company.",
  "partner-website/lib/data/company.ts": "Callers check the login and pass that person's company.",
  "partner-website/lib/data/leads.ts": "Callers check the login and pass that person's company.",
  "partner-website/lib/data/open-requests.ts": "Returns only the rough facts lib/open-request.ts lets through, nothing a renter typed.",
  "partner-website/lib/data/platform-days.ts": "Daily totals of the whole site, the same for every realtor. The page checks the login.",
  "partner-website/lib/data/quick-listing.ts": "Checks the signed token from the email.",
  "partner-website/lib/data/reminders.ts": "Callers check the login and pass that person's id.",
  "partner-website/lib/lead-alerts.ts": "Runs from the daily job, which checks its secret, and from api/lead-alert for one new request.",
  "partner-website/lib/listing-import/photos.ts": "Callers check the login and pass that person's company.",
  "partner-website/lib/listing-import/scraped-post.ts": "Callers check the login.",
  "partner-website/lib/listing-live-email.ts": "Called after an admin approves a listing.",
  "partner-website/lib/renter-login.ts": "Emails the link to the address itself, never returns it.",
  "partner-website/lib/supabase/server.ts": "Creates the client.",
  "website/app/mcp/route.ts": "Open like /api/listings: public listing fields only, same limits; requests go through /api/requests.",
};
