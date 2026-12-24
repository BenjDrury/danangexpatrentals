#!/usr/bin/env node
/**
 * Proves that a renter account (supabase/68-renter-accounts.sql) sees its own requests and nothing else.
 * Creates two throwaway renters and their requests in the real project, then removes them again.
 * Sends no email. Uses partner-website/.secret.local for the service role key.
 *
 * Usage: node scripts/run/test-renter-access.mjs
 * With the studio apps running (3001, 3002) it also opens their pages with the renter's session.
 */
import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(join(root, "partner-website/package.json"));
const { createClient } = require("@supabase/supabase-js");
const { config } = require("dotenv");
for (const f of [".secret.local", ".env.local", ".env"]) config({ path: join(root, "partner-website", f), quiet: true });

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const svc = createClient(URL_, KEY, opts);
const anon = createClient(URL_, ANON, opts);

let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
};

const tag = Date.now().toString(36);
const emails = [`renter-a-${tag}@example.com`, `renter-b-${tag}@example.com`];
const cutoff = new Date(Date.now() - 30 * 864e5).toISOString();
const users = [];
const leadIds = [];
const customerIds = [];

async function makeRenter(email) {
  const { data: lead, error } = await svc.from("leads")
    .insert({ email: email.toUpperCase(), preferred_area: "Access test", notes: "SECRET NOTE", whatsapp: null })
    .select("id, customer_id").single();
  if (error) throw error;
  leadIds.push(lead.id);
  customerIds.push(lead.customer_id);
  const { data: gate } = await svc.rpc("renter_login_gate", { p_email: email }).single();
  const created = await svc.auth.admin.createUser({
    email, email_confirm: false, app_metadata: { account_type: "renter" }, user_metadata: { renter_signup_key: gate.signup_key },
  });
  if (created.error) throw created.error;
  users.push(created.data.user.id);
  const link = await svc.auth.admin.generateLink({ type: "magiclink", email });
  const client = createClient(URL_, ANON, opts);
  const { data, error: e } = await client.auth.verifyOtp({ token_hash: link.data.properties.hashed_token, type: "magiclink" });
  if (e) throw e;
  return { client, session: data.session, leadId: lead.id };
}

try {
  const [a, b] = await Promise.all(emails.map(makeRenter));

  // Own requests only.
  const mine = await a.client.rpc("my_renter_requests", { p_cutoff: cutoff });
  check("sees exactly their own request", mine.data?.length === 1 && mine.data[0].id === a.leadId, mine.error?.message);
  check("no notes, contacts or company in the answer", !/SECRET NOTE|estate_company|whatsapp|zalo|email/i.test(JSON.stringify(mine.data)));
  const theirs = await b.client.rpc("my_renter_requests", { p_cutoff: cutoff });
  check("another renter sees only theirs", theirs.data?.length === 1 && theirs.data[0].id === b.leadId);
  check("visitors cannot call it", !!(await anon.rpc("my_renter_requests", { p_cutoff: cutoff })).error);

  // Every table and view of the API: never more than a visitor gets.
  const spec = await (await fetch(`${URL_}/rest/v1/`, { headers: { apikey: KEY, authorization: `Bearer ${KEY}` } })).json();
  const tables = Object.keys(spec.definitions);
  const PUBLIC = new Set(["public_listings", "areas", "apartment_types", "app_settings", "public_realtors", "activities", "coworking_spaces"]);
  const reads = await Promise.all(tables.map(async (t) => {
    const [r, v] = await Promise.all([a.client, anon].map((c) => c.from(t).select("*", { count: "exact" }).limit(1)));
    return { t, renter: r.error ? 0 : r.count ?? 0, visitor: v.error ? 0 : v.count ?? 0 };
  }));
  const leaks = reads.filter((r) => (PUBLIC.has(r.t) ? r.renter > r.visitor : r.renter > 0));
  check(`reads nothing private in ${tables.length} tables`, tables.length > 20 && leaks.length === 0, leaks.map((l) => `${l.t}:${l.renter}`).join(", "));

  // Writes. Each targets a row that matches nothing or the renter themself, so a hole does no damage.
  const none = "00000000-0000-4000-8000-000000000000";
  const uid = a.session.user.id;
  const ins = async (t, row) => (await a.client.from(t).insert(row)).error;
  check("cannot create a profile (partner)", !!(await ins("profiles", { id: uid, role: "partner" })));
  check("cannot create a profile (admin)", !!(await ins("profiles", { id: uid, role: "admin" })));
  check("cannot add a listing", !!(await ins("apartments", { title: "access test", status: "draft", price: 1, bedrooms: 1 })));
  check("cannot add a partner invite", !!(await ins("partner_invites", { email: emails[0], estate_company_id: none, token: `t-${tag}` })));
  check("cannot add a sign-up key", !!(await ins("renter_signup_keys", { email: `x-${tag}@example.com` })));
  const upd = await a.client.from("leads").update({ notes: "changed" }).eq("id", b.leadId).select();
  check("cannot change a request", !!upd.error || upd.data.length === 0);
  const del = await a.client.from("leads").delete().eq("id", b.leadId).select();
  check("cannot delete a request", !!del.error || del.data.length === 0);

  // Storage.
  const file = new Blob(["x"], { type: "image/png" });
  await Promise.all(["apartments", "avatars", "areas"].map(async (bucket) => {
    const up = await a.client.storage.from(bucket).upload(`${uid}/access-test-${tag}.png`, file);
    if (!up.error) await svc.storage.from(bucket).remove([`${uid}/access-test-${tag}.png`]);
    check(`cannot upload to ${bucket}`, !!up.error);
  }));

  // Functions for staff and the server.
  check("is_staff is false", (await a.client.rpc("is_staff")).data === false);
  check("is_admin is false", (await a.client.rpc("is_admin")).data === false);
  check("cannot ask the login gate", !!(await a.client.rpc("renter_login_gate", { p_email: emails[1] })).error);
  const asked = await a.client.rpc("renter_asked_listings", { p_customer: customerIds[1] });
  check("renter_asked_listings gives nothing", !!asked.error || asked.data.length === 0);

  // Changing their own metadata gives no rights; the address cannot change without the new mailbox.
  await a.client.auth.updateUser({ data: { role: "admin", account_type: "admin" } });
  check("own metadata changes nothing", (await a.client.rpc("is_staff")).data === false);
  const { data: me } = await svc.auth.admin.getUserById(uid);
  check("no profile was created", (await svc.from("profiles").select("id").eq("id", uid)).data.length === 0);
  check("account is marked as renter", me.user.app_metadata.account_type === "renter");

  // Sign-up stays closed.
  const signup = await anon.auth.signUp({ email: `new-${tag}@example.com`, password: `Pw-${tag}-123`, options: { data: { renter_signup_key: none } } });
  check("public sign-up is still closed", !!signup.error);

  // Staff addresses are recognised before anything is created or changed.
  const { data: staff } = await svc.from("profiles").select("id").eq("role", "admin").limit(1).single();
  const { data: before } = await svc.auth.admin.getUserById(staff.id);
  const gate = await svc.rpc("renter_login_gate", { p_email: before.user.email }).single();
  const { data: after } = await svc.auth.admin.getUserById(staff.id);
  check("an admin address is 'staff'", gate.data?.outcome === "staff" || gate.data?.outcome === "limited", gate.data?.outcome);
  check("and the admin account is unchanged", before.user.updated_at === after.user.updated_at);
  const wa = await svc.rpc("renter_login_gate", { p_email: "84900000000@wa.danangexpatrentals.com" }).single();
  check("placeholder logins are never emailed", wa.data?.outcome === "unknown");
  const again = await svc.rpc("renter_login_gate", { p_email: emails[0] }).single();
  check("a second email within a minute is refused", again.data?.outcome === "limited");

  // Studio apps with the renter's session planted in the cookie they read.
  const ref = new URL(URL_).hostname.split(".")[0];
  const value = `base64-${Buffer.from(JSON.stringify(a.session)).toString("base64url")}`;
  const chunks = value.match(/.{1,3000}/g);
  const cookie = chunks.length === 1 ? `sb-${ref}-auth-token=${value}` : chunks.map((c, i) => `sb-${ref}-auth-token.${i}=${c}`).join("; ");
  const pages = {
    "http://localhost:3002": ["/", "/listings", "/leads", "/contacts", "/settings", "/admin/partners"],
    "http://localhost:3001": ["/", "/leads", "/partners", "/partner-applications", "/apartments", "/areas"],
  };
  await Promise.all(Object.entries(pages).map(async ([base, paths]) => {
    if (!(await fetch(`${base}/login`).then(() => true, () => false))) return console.log(`skip ${base} is not running`);
    await Promise.all(paths.map(async (p) => {
      const res = await fetch(base + p, { headers: { cookie }, redirect: "manual" });
      const html = await res.text();
      const to = res.headers.get("location") ?? html.match(/NEXT_REDIRECT;\w+;([^;]+)/)?.[1] ?? "";
      check(`${base}${p} refuses the renter`, /unauthorized/.test(to) || res.status === 404, `${res.status} ${to}`);
    }));
  }));
} finally {
  // Only rows made above.
  await Promise.all(users.map((id) => svc.auth.admin.deleteUser(id)));
  if (leadIds.length) await svc.from("leads").delete().in("id", leadIds);
  if (customerIds.length) await svc.from("customers").delete().in("id", customerIds);
  const left = await svc.from("leads").select("id").in("email", [...emails, ...emails.map((e) => e.toUpperCase())]);
  console.log(left.data?.length === 0 ? "cleaned up" : "CLEAN-UP INCOMPLETE");
}
console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);
