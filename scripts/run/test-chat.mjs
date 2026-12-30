#!/usr/bin/env node
/**
 * Proves who can read and write a chat (supabase/83-chat.sql). Creates a throwaway company, realtor and two renters
 * in the real project, then removes them again. Sends no email. The test home is never shown on the site.
 *
 * Usage: node scripts/run/test-chat.mjs
 *        node scripts/run/test-chat.mjs --keep     leaves the accounts and prints how to sign in, to try the pages
 *        node scripts/run/test-chat.mjs --clean    removes what --keep left
 */
import { createRequire } from "module";
import { createHash, randomUUID } from "crypto";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(join(root, "partner-website/package.json"));
const { createClient } = require("@supabase/supabase-js");
const { config } = require("dotenv");
for (const f of [".secret.local", ".env.local", ".env"]) config({ path: join(root, "partner-website", f), quiet: true });
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const connect = (key) => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, opts);
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const svc = connect(process.env.SUPABASE_SERVICE_ROLE_KEY);
const anon = connect(ANON);

let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${!ok && detail ? ` (${detail})` : ""}`);
};
const must = async (q) => { const { data, error } = await q; if (error) throw new Error(error.message); return data; };

// Resend's own test mailbox: a stray email reaches nobody and does not bounce.
const EMAIL = (who) => `delivered+chat-test-${who}@resend.dev`;
const NAME = "Chat test company";
const PHONE = "+84900000917";

async function clean() {
  const { data: companies } = await svc.from("estate_companies").select("id").eq("name", NAME);
  const { data: leads } = await svc.from("leads").select("id, customer_id").ilike("email", "delivered+chat-test-%@resend.dev");
  const { data: users } = await svc.auth.admin.listUsers({ perPage: 1000 });
  for (const u of users.users.filter((x) => /^delivered\+chat-test-.*@resend\.dev$/.test(x.email ?? ""))) await svc.auth.admin.deleteUser(u.id);
  await svc.from("chats").delete().like("renter_email", "delivered+chat-test-%@resend.dev");
  await svc.from("chat_optouts").delete().like("email", "delivered+chat-test-%@resend.dev");
  await svc.from("signup_allowlist").delete().like("email", "delivered+chat-test-%@resend.dev");
  // Sign-in links are limited to 8 a day per address, which a few test runs use up.
  const hashes = ["a", "b", "realtor"].map((who) => createHash("sha256").update(EMAIL(who)).digest("hex"));
  await svc.from("renter_login_requests").delete().in("email_hash", hashes);
  if (leads?.length) {
    await svc.from("leads").delete().in("id", leads.map((l) => l.id));
    await svc.from("customers").delete().in("id", leads.map((l) => l.customer_id).filter(Boolean));
  }
  for (const c of companies ?? []) {
    await svc.from("apartments").delete().eq("estate_company_id", c.id);
    await svc.from("estate_companies").delete().eq("id", c.id);
  }
  const { count } = await svc.from("estate_companies").select("id", { count: "exact", head: true }).eq("name", NAME);
  console.log(count === 0 ? "cleaned up" : "CLEAN-UP INCOMPLETE");
}

async function renter(who, homeId, whatsapp) {
  const email = EMAIL(who);
  await must(svc.from("leads").insert({ email, whatsapp, apartment_id: homeId, preferred_area: "Chat test", length_of_stay: "6 months" }));
  const gate = await must(svc.rpc("renter_login_gate", { p_email: email }).single());
  await must(svc.auth.admin.createUser({ email, email_confirm: false, app_metadata: { account_type: "renter" }, user_metadata: { renter_signup_key: gate.signup_key } }));
  return email;
}
async function signIn(email) {
  const link = await must(svc.auth.admin.generateLink({ type: "magiclink", email }));
  const client = connect(ANON);
  await must(client.auth.verifyOtp({ token_hash: link.properties.hashed_token, type: "magiclink" }));
  return client;
}

if (process.argv.includes("--clean")) {
  await clean();
  process.exit(0);
}
const keep = process.argv.includes("--keep");
try {
  await clean();
  const [{ id: area }] = await must(svc.from("areas").select("id").order("id").limit(1));
  const company = await must(svc.from("estate_companies").insert({ name: NAME, facebook_id: `chat-test-${randomUUID()}`, claimed_at: new Date().toISOString(), show_on_site: false }).select("id").single());
  // Last checked in 2020, so the site never shows it.
  const home = await must(svc.from("apartments").insert({
    title: "Chat test home", estate_company_id: company.id, area_id: area, price: 500, price_display: "$500", bedrooms: 1, status: "available",
    main_image: "", last_validity_check: "2020-01-01T00:00:00Z",
  }).select("id").single());
  const realtorEmail = EMAIL("realtor"), password = randomUUID();
  await must(svc.from("signup_allowlist").insert({ email: realtorEmail }));
  const { user } = await must(svc.auth.admin.createUser({ email: realtorEmail, email_confirm: true, password }));
  await must(svc.from("profiles").upsert({ id: user.id, role: "partner", estate_company_id: company.id, display_name: "Chat Test" }));

  // B types A's phone number into the form, which joins them into one customer.
  const aEmail = await renter("a", home.id, PHONE);
  const bEmail = await renter("b", null, PHONE);
  const [a, b] = await Promise.all([signIn(aEmail), signIn(bEmail)]);
  const realtor = connect(ANON);
  await must(realtor.auth.signInWithPassword({ email: realtorEmail, password }));

  const mine = await must(a.rpc("my_chats"));
  const chat = mine[0]?.id;
  check("a request about a partner's home opens a chat", mine.length === 1 && mine[0].company_name === NAME && mine[0].last_is_request);
  check("the renter is told that this realtor has no contact details from the request", mine[0]?.knows_contact === false);
  check("another renter with the same phone number does not see it", (await must(b.rpc("my_chats"))).length === 0);
  const cut = { p_cutoff: new Date().toISOString() };
  check("nor read it", (await must(b.rpc("my_chat_messages", { p_chat: chat, ...cut }))).length === 0);
  check("nor write in it", (await must(b.rpc("send_my_chat_message", { p_chat: chat, p_body: "x" }).single())).outcome === "gone");
  check("nor stop it", (await must(b.rpc("stop_my_chat", { p_chat: chat, p_stop: true }))) === false);

  for (const [who, client] of [["a visitor", anon], ["a renter", a], ["a realtor", realtor]]) {
    const reads = await Promise.all(["chats", "chat_messages", "chat_optouts", "chat_translations", "chat_viewings"].map((t) => client.from(t).select("*").limit(1)));
    check(`${who} cannot read the tables`, reads.every((r) => r.error || r.data.length === 0));
    const write = await client.from("chat_messages").insert({ chat_id: chat, sender: "realtor", body: "forged" });
    check(`${who} cannot write to them`, !!write.error);
    const fns = await Promise.all([
      client.rpc("chat_add", { p_chat: chat, p_sender: "realtor", p_user: null, p_body: "forged 0912345678", p_apartment: null }),
      client.rpc("chat_open", { p_email: aEmail, p_company: company.id }),
      client.rpc("chat_claim_email", { p_message: chat }),
      client.rpc("my_renter_email"),
      client.rpc("chat_translate_start", { p_message: chat, p_lang: "vi", p_user: user.id, p_company: company.id }),
      client.rpc("ai_spent_this_month"),
      client.rpc("chat_offer_viewing", { p_chat: chat, p_company: company.id, p_user: null, p_apartment: home.id, p_times: [new Date(Date.now() + 864e5).toISOString()], p_place: "" }),
      client.rpc("chat_viewing_step", { p_viewing: chat, p_sender: "renter", p_user: null, p_event: "confirm", p_time: null }),
      client.rpc("viewing_json", { p_viewing: chat, p_event: "offer" }),
    ]);
    check(`${who} cannot call the server's functions`, fns.every((r) => r.error));
  }
  check("a visitor cannot list chats", !!(await anon.rpc("my_chats")).error);
  check("a realtor has no renter chats", (await must(realtor.rpc("my_chats"))).length === 0);

  // Live signal, with nothing in it.
  const got = new Promise((done) => {
    const timer = setTimeout(() => done(null), 10_000);
    anon.channel(`chat:${mine[0].topic}`).on("broadcast", { event: "new" }, (m) => { clearTimeout(timer); done(m.payload); })
      .subscribe(async (s) => { if (s === "SUBSCRIBED") check("the renter can write", (await must(a.rpc("send_my_chat_message", { p_chat: chat, p_body: "Hello" }).single())).outcome === "sent"); });
  });
  const signal = await got;
  check("the other side gets a live signal", !!signal, "nothing within 10 seconds");
  check("and the signal holds no text", !!signal && Object.keys(signal).every((k) => k === "id"), JSON.stringify(signal));
  await anon.removeAllChannels();

  const add = (id, body) => must(svc.rpc("chat_add", { p_chat: id, p_sender: "realtor", p_user: user.id, p_body: body, p_apartment: home.id }).single());
  check("the realtor can answer", (await add(chat, "Yes, it is free")).outcome === "sent");
  check("the renter has 1 unread", (await must(a.rpc("my_chats")))[0].unread === 1);
  const read = await must(a.rpc("my_chat_messages", { p_chat: chat, ...cut }));
  check("the renter reads all messages in order", read.map((m) => m.body).join("|") === "|Hello|Yes, it is free");
  check("and then has none unread", (await must(a.rpc("my_chats")))[0].unread === 0);
  await must(svc.from("leads").insert({ email: aEmail, apartment_id: home.id, move_date: "March" }));
  const again = await must(a.rpc("my_chats"));
  check("a new request lands in the same chat", again.length === 1 && again[0].last_is_request);

  // Leads in the contacts.
  const lead = async () => (await must(svc.from("partner_contacts").select("id, name, email, phone, whatsapp, kind, lead_status").eq("chat_id", chat)))[0];
  const first = await lead();
  check("the chat has a lead in the company's contacts", first?.kind === "renter" && first.name === "Chat test home");
  check("without the renter's details", !first.email && !first.phone && !first.whatsapp);
  check("written to counts as in contact", first.lead_status === "contacted", first.lead_status);
  check("the realtor reads it", (await must(realtor.from("partner_contacts").select("id").eq("chat_id", chat))).length === 1);
  const renterSees = await a.from("partner_contacts").select("id, lead_status").eq("chat_id", chat);
  check("the renter does not", !renterSees.data?.length);

  // Viewings.
  const at = (hours) => new Date(Math.floor(Date.now() / 6e4) * 6e4 + hours * 36e5).toISOString();
  const offer = (times, comp = company.id, apt = home.id) =>
    must(svc.rpc("chat_offer_viewing", { p_chat: chat, p_company: comp, p_user: user.id, p_apartment: apt, p_times: times, p_place: "Lobby" }).single());
  check("another company cannot suggest a viewing here", (await offer([at(24)], randomUUID())).outcome === "gone");
  check("nor for a home that is not theirs", (await offer([at(24)], company.id, randomUUID())).outcome === "gone");
  check("no times in the past, too far away, or more than 3", (await Promise.all([offer([at(-1)]), offer([at(24 * 91)]), offer([]), offer([at(1), at(2), at(3), at(4)])])).every((x) => x.outcome === "times"));
  check("the realtor can suggest times", (await offer([at(48), at(24)])).outcome === "sent");
  const shownViewing = async () => (await must(a.rpc("my_chat_messages", { p_chat: chat, ...cut }))).filter((m) => m.viewing).at(-1).viewing;
  const v = await shownViewing();
  check("the renter sees them in order, with the place", v.event === "offer" && v.status === "offered" && v.place === "Lobby" && Date.parse(v.times[0]) === Date.parse(at(24)) && v.times.length === 2);
  const reply = (client, event, time = null) => must(client.rpc("answer_my_viewing", { p_viewing: v.id, p_event: event, p_time: time }).single()).then((x) => x.outcome);
  const step = (event) => must(svc.rpc("chat_viewing_step", { p_viewing: v.id, p_sender: "realtor", p_user: user.id, p_event: event, p_time: v.times[0] }).single()).then((x) => x.outcome);
  check("another renter cannot answer", (await reply(b, "confirm", v.times[0])) === "gone");
  check("nor the realtor for the renter", (await reply(realtor, "confirm", v.times[0])) === "gone" && (await step("confirm")) === "done");
  check("only a suggested time can be confirmed", (await reply(a, "confirm", at(30))) === "late");
  check("before that there is nothing for a calendar", (await must(a.rpc("my_viewing", { p_viewing: v.id }))).length === 0);
  const both = await Promise.all([reply(a, "confirm", v.times[0]), reply(a, "confirm", v.times[1])]);
  check("two answers at once count once", both.sort().join() === "done,sent", both.join());
  check("a confirmed viewing moves the lead along", (await lead()).lead_status === "viewing");
  await must(realtor.from("partner_contacts").update({ lead_status: "lost" }).eq("id", first.id));
  await must(svc.rpc("chat_add", { p_chat: chat, p_sender: "realtor", p_user: user.id, p_body: "One more thing", p_apartment: null }));
  check("what the realtor set stays", (await lead()).lead_status === "lost");
  const cal = await must(a.rpc("my_viewing", { p_viewing: v.id }));
  check("the renter gets it for their calendar", cal.length === 1 && cal[0].title === "Chat test home" && v.times.some((x) => Date.parse(x) === Date.parse(cal[0].starts_at)));
  check("another renter does not", (await must(b.rpc("my_viewing", { p_viewing: v.id }))).length === 0);
  check("declining after confirming does nothing", (await reply(a, "decline")) === "done");
  check("the realtor can cancel, once", (await step("cancel")) === "sent" && (await step("cancel")) === "done" && (await shownViewing()).status === "cancelled");

  // Translations.
  const mid = Object.fromEntries(read.map((m) => [m.body, m.id]));
  const [fromRealtor, fromRenter] = [mid["Yes, it is free"], mid.Hello];
  const { data: { user: ua } } = await a.auth.getUser(), { data: { user: ub } } = await b.auth.getUser();
  const tr = (message, person, comp = null, more = {}) =>
    must(svc.rpc("chat_translate_start", { p_message: message, p_lang: "vi", p_user: person, p_company: comp, ...more }).single());
  check("another renter cannot have a message translated", (await tr(fromRealtor, ub.id)).outcome === "gone");
  check("nor a realtor as if they were the renter", (await tr(fromRealtor, user.id)).outcome === "gone");
  check("nor another company", (await tr(fromRenter, user.id, randomUUID())).outcome === "gone");
  check("nobody translates their own message", (await tr(fromRenter, ua.id)).outcome === "gone" && (await tr(fromRealtor, user.id, company.id)).outcome === "gone");
  check("without money left nothing new is translated", (await tr(fromRealtor, ua.id, null, { p_can_pay: false })).outcome === "unavailable");
  const five = await Promise.all([1, 2, 3, 4, 5].map(() => tr(fromRealtor, ua.id)));
  check("5 clicks at once pay for 1 translation", five.map((x) => x.outcome).sort().join() === "busy,busy,busy,busy,go", five.map((x) => x.outcome).join());
  const rowOf = () => svc.from("chat_translations").update({ started_at: "2026-01-01T00:00:00Z" }).eq("message_id", fromRealtor);
  await must(rowOf());
  const second = (await tr(fromRealtor, ua.id)).outcome;
  await must(rowOf());
  check("a failed one can be tried once more, then no more", second === "go" && (await tr(fromRealtor, ua.id)).outcome === "failed");
  await must(svc.from("chat_translations").update({ body: "Còn trống" }).eq("message_id", fromRealtor));
  const saved = await tr(fromRealtor, ua.id, null, { p_can_pay: false });
  check("a saved one comes back without paying", saved.outcome === "saved" && saved.body === "Còn trống");
  const shown = (await must(a.rpc("my_chat_messages", { p_chat: chat, ...cut, p_lang: "vi" }))).find((m) => m.id === fromRealtor);
  check("and shows with the message", shown.translation === "Còn trống");
  check("the realtor can have the renter's message translated", (await tr(fromRenter, user.id, company.id)).outcome === "go");
  const fill = await must(svc.from("chat_messages").insert(Array.from({ length: 13 }, (_, i) => ({ chat_id: chat, sender: "realtor", body: `Fill ${i}` }))).select("id"));
  const langs = ["en", "vi", "ko", "ru", "zh", "fr", "de", "es"];
  await must(svc.from("chat_translations").insert(fill.flatMap((m) => langs.map((lang) => ({ message_id: m.id, lang, requested_by: ua.id }))).slice(0, 100)));
  const [extra] = await must(svc.from("chat_messages").insert({ chat_id: chat, sender: "realtor", body: "One more" }).select("id"));
  check("after 100 in a day a person has to wait", (await tr(extra.id, ua.id)).outcome === "limit");
  await must(svc.from("chat_messages").delete().in("id", [...fill, extra].map((m) => m.id)));

  check("the renter can stop the realtor", (await must(a.rpc("stop_my_chat", { p_chat: chat, p_stop: true }))) === true && (await add(chat, "hey")).outcome === "stopped");
  await must(a.rpc("stop_my_chat", { p_chat: chat, p_stop: false }));
  check("and allow them again", (await add(chat, "Hello again")).outcome === "sent");

  await must(svc.from("leads").insert({ email: aEmail, apartment_id: home.id, created_at: "2026-12-01T00:00:00Z" }));
  check("a request from before the change showed them", (await must(a.rpc("my_chats")))[0].knows_contact === true);

  // A realtor writes first.
  const cold = await must(svc.rpc("chat_open", { p_email: bEmail, p_company: company.id, p_looking_for: "Chat test" }));
  check("an opened chat stays hidden until something is sent", (await must(b.rpc("my_chats"))).length === 0);
  const tries = [];
  for (let i = 1; i <= 4; i++) tries.push((await add(cold, `First contact ${i}`)).outcome);
  check("3 first messages, then the realtor waits for an answer", tries.join() === "sent,sent,sent,wait", tries.join());
  const [bChat] = await must(b.rpc("my_chats"));
  check("the renter is told that this realtor has no contact details", bChat?.unread === 3 && bChat.knows_contact === false);
  await must(svc.from("chat_optouts").insert({ email: bEmail }));
  check("a renter who wants no first messages gets none", (await add(cold, "x")).outcome === "stopped");
  await must(svc.from("chat_optouts").delete().eq("email", bEmail));
  await must(b.rpc("send_my_chat_message", { p_chat: cold, p_body: "Hi" }).single());
  check("after an answer the realtor can go on", (await add(cold, "Great")).outcome === "sent");

  if (keep) {
    const link = await must(svc.auth.admin.generateLink({ type: "magiclink", email: aEmail }));
    console.log(JSON.stringify({ renter: `http://localhost:3000/sign-in/confirm?token_hash=${link.properties.hashed_token}&next=/messages`, partner: "http://localhost:3002/login", realtorEmail, password, chat, cold }, null, 1));
  }
} catch (e) {
  failed++;
  console.log("FAIL", e.message);
} finally {
  if (!keep) await clean();
}
console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);
