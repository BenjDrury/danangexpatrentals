#!/usr/bin/env node
/**
 * Proves the limits in supabase/91-limits.sql. Requests and applications are tried as a visitor inside a transaction that is
 * undone, so none is ever saved. The AI part writes a few entries for a made-up feature and removes them; no AI is called.
 *
 * Usage: node scripts/run/test-limits.mjs
 */
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import pg from "pg";

const scripts = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const f of [".env", ".secret.local"]) config({ path: join(scripts, f), quiet: true });
const open = async () => {
  const c = new pg.Client({ connectionString: process.env.SUPABASE_DB_URI, ssl: { rejectUnauthorized: false } });
  await c.connect();
  return c;
};
let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` (${detail})`}`);
};

const db = await open();
/** Runs as a visitor (or our server) and undoes everything. */
async function undone(role, run) {
  await db.query("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role })]);
    await db.query(`set local role ${role}`);
    return await run();
  } finally {
    await db.query("rollback");
  }
}
/** How many of `n` inserts pass, and why the next one did not. */
async function passes(n, sql, values) {
  for (let i = 0; i < n; i++) {
    await db.query("savepoint s");
    try {
      await db.query(sql, values(i));
    } catch (e) {
      await db.query("rollback to savepoint s");
      return { count: i, why: e.message };
    }
  }
  return { count: n, why: "" };
}

const LEAD = "insert into leads (id, email, whatsapp, notes) values (gen_random_uuid(), $1, $2, $3)";
const mail = (x) => `delivered+limit-${x}@resend.dev`;
const { rows: [now] } = await db.query("select (select count(*) from leads where created_at > now() - interval '1 hour')::int lead_hour, (select count(*) from partner_applications where created_at > now() - interval '1 hour')::int app_hour");

let r = await undone("anon", () => passes(30, LEAD, () => [mail("one"), null, null]));
check("one email address can send 25 requests a day", r.count === 25 && r.why === "too_many_requests", JSON.stringify(r));
r = await undone("anon", () => passes(30, LEAD, (i) => [mail(i), i % 2 ? "+84 900 000 918" : "+84900000918", null]));
check("one phone number can send 25, however it is written", r.count === 25 && r.why === "too_many_requests", JSON.stringify(r));
r = await undone("anon", () => passes(45, LEAD, (i) => [mail(i), null, null]));
check("all visitors together can send 40 an hour", r.count === 40 - now.lead_hour && r.why === "too_many_requests", JSON.stringify(r));
r = await undone("service_role", () => passes(45, LEAD, () => [mail("one"), null, null]));
check("our server is not limited", r.count === 45, JSON.stringify(r));

const kept = await undone("anon", async () => {
  await db.query(LEAD, [mail("long"), null, "x".repeat(50_000)]);
  await db.query("reset role");
  return (await db.query("select char_length(notes) n from leads where email = $1", [mail("long")])).rows[0].n;
});
check("long texts are cut", kept === 2500, kept);

const replies = await undone("anon", async () => {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const id = (await db.query("select gen_random_uuid() id")).rows[0].id;
    await db.query("insert into leads (id, email) values ($1, $2)", [id, mail("reply")]);
    out.push((await db.query("select lead_auto_reply_allowed($1) ok", [id])).rows[0].ok);
  }
  return out.join();
});
check("an address gets 5 automatic answers a day", replies === "true,true,true,true,true,false", replies);

const APP = "insert into partner_applications (name, email, whatsapp) values ('Limit test', $1, '1')";
r = await undone("anon", () => passes(5, APP, () => [mail("one")]));
check("one address can send 3 partner applications a day", r.count === 3 && r.why === "too_many_requests", JSON.stringify(r));
r = await undone("anon", () => passes(20, APP, (i) => [mail(i)]));
check("all visitors together can send 15 an hour", r.count === 15 - now.app_hour && r.why === "too_many_requests", JSON.stringify(r));

for (const fn of ["ai_reserve('x',null,null,'x',0,0)", "ai_settle(1,0)", "my_company_has_room()"]) {
  const why = await undone("anon", () => db.query(`select ${fn}`).then(() => "allowed", (e) => e.message));
  check(`a visitor cannot call ${fn.split("(")[0]}`, /permission denied/.test(why), why);
}

const FEATURE = "limit_test";
const many = await Promise.all(Array.from({ length: 6 }, open));
try {
  const reserve = (c, max, budget, daily = null, company = null) =>
    c.query("select * from ai_reserve($1, $2, null, 'test', $3, 1000, $4, $5)", [FEATURE, company, max, budget, daily]).then((x) => x.rows[0]);
  const at = await Promise.all(Array.from({ length: 24 }, (_, i) => reserve(many[i % 6], 0.001, 0.005)));
  check("24 AI calls at once cannot pass the budget", at.filter((x) => x.outcome === "ok").length === 5, JSON.stringify(at.map((x) => x.outcome)));
  const { rows: [left] } = await db.query("select count(*)::int n, sum(cost_usd)::float s from ai_usage where feature = $1", [FEATURE]);
  check("calls that never report back stay counted in full", left.n === 5 && Math.abs(left.s - 0.005) < 1e-9, JSON.stringify(left));
  await db.query("select ai_settle(id, 0) from ai_usage where feature = $1", [FEATURE]);
  check("the real cost frees the rest", (await reserve(db, 0.001, 0.005)).outcome === "ok");
  const { rows: [c] } = await db.query("select id from estate_companies limit 1");
  const day = await Promise.all(Array.from({ length: 12 }, (_, i) => reserve(many[i % 6], 0, 1, 4, c.id)));
  check("12 at once cannot pass the daily limit", day.filter((x) => x.outcome === "ok").length === 4, JSON.stringify(day.map((x) => x.outcome)));
} finally {
  await db.query("delete from ai_usage where feature = $1", [FEATURE]);
  await Promise.all(many.map((c) => c.end()));
}

const { rows: buckets } = await db.query("select id from storage.buckets where file_size_limit is null or allowed_mime_types is null or 'image/svg+xml' = any(allowed_mime_types)");
check("every upload folder has a size and type limit", !buckets.length, JSON.stringify(buckets));
await db.end();
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
