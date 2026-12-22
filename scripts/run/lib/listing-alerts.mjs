/**
 * Email the admin when a realtor reaches the listing target (Admin → Scraping, default 10)
 * for the first time, with every contact we hold. One email per run covering all of them;
 * a company is marked only after the email is accepted, so a failed send is retried.
 * Every realtor in the email we have never messaged (and who has no account yet) also gets an
 * "Invite realtor" task in Admin → Tasks, with the first message ready.
 */

import { createRequire } from "module";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { parse } from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "../../..");
const require = createRequire(import.meta.url);

/** The Resend key already lives with the admin site; scripts/.secret.local wins if it has one. */
function resendKey() {
  if (process.env.RESEND_API_KEY) return process.env.RESEND_API_KEY.trim();
  try {
    return parse(readFileSync(join(root, "admin-website/.secret.local"))).RESEND_API_KEY?.trim() || null;
  } catch {
    return null;
  }
}

async function selectAll(query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query().range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** [label, text, href] for each way of reaching the company. */
function contacts(c) {
  const out = [];
  const digits = (v) => String(v || "").replace(/\D/g, "");
  const wa = digits(c.contact_whatsapp || c.contact_phone);
  if (wa.length >= 8) out.push(["WhatsApp", c.contact_whatsapp || c.contact_phone, `https://wa.me/${wa}`]);
  const phone = digits(c.contact_phone);
  if (phone.startsWith("84")) out.push(["Zalo", `0${phone.slice(2)}`, `https://zalo.me/0${phone.slice(2)}`]);
  if (c.contact_phone) out.push(["Phone", c.contact_phone, `tel:${c.contact_phone}`]);
  if (c.contact_email) out.push(["Email", c.contact_email, `mailto:${c.contact_email}`]);
  if (/^https?:\/\//.test(c.page_url || "")) out.push(["Facebook", c.page_url, c.page_url]);
  return out;
}

function buildEmail(hits, target) {
  const subject =
    hits.length === 1
      ? `${hits[0].name} reached ${hits[0].total} listings`
      : `${hits.length} realtors reached ${target}+ listings`;
  const intro = `Reached ${target} listings for the first time. Search the name in Admin → Partners to create their invite link.`;
  const summary = (c) =>
    `${c.total} listings (${c.live} live)` + (c.claimed_at ? " · already signed in to Partner Studio" : "");

  const text = [
    intro,
    ...hits.map((c) =>
      [`${c.name}: ${summary(c)}`, ...contacts(c).map(([label, value, href]) => `  ${label}: ${label === "Facebook" ? href : `${value}  ${href}`}`)].join("\n"),
    ),
  ].join("\n\n");

  const html =
    `<p>${esc(intro)}</p>` +
    hits
      .map(
        (c) =>
          `<h3 style="margin:24px 0 4px">${esc(c.name)}</h3><div>${esc(summary(c))}</div><ul>` +
          (contacts(c)
            .map(([label, value, href]) => `<li>${label}: <a href="${esc(href)}">${esc(label === "Facebook" ? "profile" : value)}</a></li>`)
            .join("") || "<li>No contact details yet</li>") +
          "</ul>",
      )
      .join("");

  return { subject, text, html };
}

export async function sendListingAlerts({ supabase, settings, dryRun = false, log = console.log }) {
  const target = Number(settings.target_listings_per_company) || 10;

  const listings = await selectAll(() =>
    supabase.from("apartments").select("estate_company_id, status").not("estate_company_id", "is", null).order("id"),
  );
  const counts = new Map();
  for (const a of listings) {
    const n = counts.get(a.estate_company_id) || { total: 0, live: 0 };
    n.total++;
    if (a.status === "available") n.live++;
    counts.set(a.estate_company_id, n);
  }

  const pending = await selectAll(() =>
    supabase
      .from("estate_companies")
      .select("id, name, page_url, contact_phone, contact_whatsapp, contact_email, claimed_at")
      .is("listing_alert_sent_at", null)
      .order("id"),
  );
  const hits = pending
    .map((c) => ({ ...c, ...counts.get(c.id) }))
    .filter((c) => c.total >= target)
    .sort((a, b) => b.total - a.total);

  if (!hits.length) return log(`Alerts: no new realtor with ${target}+ listings.`);

  const email = buildEmail(hits, target);
  if (dryRun) return log(`Alerts (dry run, nothing sent)\nSubject: ${email.subject}\n\n${email.text}`);

  const key = resendKey();
  if (!key) throw new Error("no RESEND_API_KEY (scripts/ or admin-website/.secret.local)");
  const { LEAD_NOTIFY_EMAIL, RESEND_FROM_EMAIL } = require(join(root, "backend/dist/index.js"));
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(30_000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: RESEND_FROM_EMAIL, to: LEAD_NOTIFY_EMAIL, ...email }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);

  const { error } = await supabase
    .from("estate_companies")
    .update({ listing_alert_sent_at: new Date().toISOString() })
    .in("id", hits.map((c) => c.id));
  if (error) throw new Error(`email sent but not recorded: ${error.message}`);
  log(`Alerts: emailed you about ${hits.length} realtor(s).`);
  await addInviteTasks({ supabase, hits, log });
}

/** One "Invite realtor" task per realtor we have never messaged; never a second one for the same realtor. */
export async function addInviteTasks({ supabase, hits, log = console.log }) {
  const ids = hits.filter((c) => !c.claimed_at).map((c) => c.id);
  if (!ids.length) return;
  const [{ data: comms, error: e1 }, { data: tasks, error: e2 }, { data: statuses, error: e3 }] = await Promise.all([
    supabase.from("partner_communications").select("estate_company_id").in("estate_company_id", ids),
    supabase.from("admin_tasks").select("estate_company_id").eq("kind", "invite_realtor").in("estate_company_id", ids),
    // Any status (lost, requested access, …) means we already dealt with them.
    supabase.from("realtor_status").select("estate_company_id").in("estate_company_id", ids),
  ]);
  if (e1 || e2 || e3) return log(`Alerts: could not add invite tasks: ${(e1 || e2 || e3).message}`);
  const skip = new Set([...(comms || []), ...(tasks || []), ...(statuses || [])].map((r) => r.estate_company_id));
  const rows = hits
    .filter((c) => ids.includes(c.id) && !skip.has(c.id))
    .map((c) => ({ kind: "invite_realtor", title: `Offer an account: ${c.name} (${c.total} listings)`, estate_company_id: c.id }));
  if (!rows.length) return log("Alerts: every realtor in the email was already messaged, no new tasks.");
  const { error } = await supabase.from("admin_tasks").insert(rows);
  log(error ? `Alerts: could not add invite tasks: ${error.message}` : `Alerts: added ${rows.length} invite task(s) to Admin → Tasks.`);
}
