#!/usr/bin/env node
/**
 * Checks that the live database and the code follow the access rules (scripts/lib/access-rules.mjs,
 * explained in docs/ACCESS-RULES.md). Changes nothing: every test write is rolled back.
 *
 * Usage: npm run check-access            all checks
 *        npm run check-access -- --code  only the code (no database needed)
 */
import { execFileSync } from "child_process";
import { config } from "dotenv";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import {
  NO_LOGIN_CHECK, PRIVATE_NAMES, PUBLIC_COLUMNS, SIGNED_IN_FUNCTIONS, TABLES, VISITOR_FUNCTIONS, VISITOR_INSERTS,
} from "../lib/access-rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
let failed = 0;
const check = (name, problems) => {
  const list = [problems].flat().filter(Boolean);
  if (list.length) failed++;
  console.log(`${list.length ? "FAIL" : "ok  "} ${name}${list.length ? `\n       ${[...list.slice(0, 12), ...(list.length > 12 ? [`and ${list.length - 12} more`] : [])].join("\n       ")}` : ""}`);
};
const diff = (got, want, what) => [
  ...got.filter((x) => !want.includes(x)).map((x) => `${what} ${x}: open, but not in the rules`),
  ...want.filter((x) => !got.includes(x)).map((x) => `${what} ${x}: in the rules, but not open`),
];

/* ---------- code ---------- */

function checkCode() {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "partner-website", "admin-website", "website"], { cwd: root, encoding: "utf8" })
    .split("\n").filter((f) => /\.tsx?$/.test(f) && !/\.claude\/|\.next\//.test(f));
  const read = (f) => { try { return readFileSync(join(root, f), "utf8"); } catch { return ""; } };
  const guard = /\b(requireAdmin|requirePartner|requireStudioCompany|getStudioUser)\(|CRON_SECRET/;
  const actions = [], keys = [], publicSite = [], client = [];

  for (const f of files) {
    const src = read(f);
    if (/service_role|SERVICE_ROLE|getServiceRoleClient/.test(src)) {
      if (f.startsWith("website/")) publicSite.push(`${f}: the public site must never have the all-access key`);
      if (/^\s*["']use client["']/.test(src)) client.push(`${f}: all-access key in browser code`);
    }
    if (f.startsWith("website/") || f in NO_LOGIN_CHECK) continue;
    if (/getServiceRoleClient\(\)/.test(src) && !guard.test(src)) keys.push(`${f}: uses the all-access key without a login check`);
    const isAction = /^\s*["']use server["']/.test(src);
    if (isAction || /\/route\.ts$/.test(f)) {
      // Each exported function stands alone: anyone can call it directly.
      for (const body of src.split(/^(?=export )/m)) {
        const name = body.match(/^export (?:async function|const) (\w+)/)?.[1];
        if (!name || (!isAction && !/^(GET|POST|PUT|PATCH|DELETE)$/.test(name))) continue;
        const helpers = [...src.matchAll(/^(?:async )?function (\w+)[\s\S]*?^\}/gm)].filter((m) => guard.test(m[0])).map((m) => m[1]);
        if (!guard.test(body) && !helpers.some((h) => body.includes(`${h}(`))) actions.push(`${f}: ${name}() has no login check`);
      }
    }
  }
  check("every server action and route checks who is asking", actions);
  check("the all-access key is only used behind a login check", keys);
  check("the public site has no all-access key", publicSite);
  check("no all-access key in browser code", client);
  check("the exceptions still exist", Object.keys(NO_LOGIN_CHECK).filter((f) => !files.includes(f)).map((f) => `${f}: file is gone, remove it from the rules`));
}

/* ---------- database: what is open on paper ---------- */

const META = `select json_build_object(
  'tables', (select json_agg(json_build_object('name', k.relname, 'view', k.relkind <> 'r', 'rls', k.relrowsecurity)) from pg_class k
    where relnamespace = 'public'::regnamespace and relkind in ('r','p','v','m')),
  'reads', (select json_agg(distinct table_name) from information_schema.column_privileges
    where table_schema = 'public' and grantee in ('anon','PUBLIC') and privilege_type = 'SELECT'),
  'writes', (select json_agg(table_name || '.' || column_name || ' ' || privilege_type) from information_schema.column_privileges
    where table_schema = 'public' and grantee in ('anon','PUBLIC') and privilege_type in ('INSERT','UPDATE')),
  'deletes', (select json_agg(table_name || ' ' || privilege_type) from information_schema.table_privileges
    where table_schema = 'public' and grantee in ('anon','PUBLIC') and privilege_type in ('DELETE','TRUNCATE')),
  'columns', (select json_agg(json_build_object('t', table_name, 'c', column_name)) from information_schema.columns where table_schema = 'public'),
  'anonFns', (select json_agg(distinct proname) from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('anon', oid, 'execute')),
  'userFns', (select json_agg(distinct proname) from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('authenticated', oid, 'execute')),
  'defaults', (select json_agg(d.defaclobjtype::text || ': ' || a.grantee::regrole::text) from pg_default_acl d, aclexplode(d.defaclacl) a
    where d.defaclnamespace = 'public'::regnamespace and d.defaclrole = 'postgres'::regrole and a.grantee::regrole::text in ('anon','authenticated')),
  'files', (select json_agg(polname::text) from pg_policy where polrelid = 'storage.objects'::regclass and polcmd in ('r','*')
    and (0 = any (polroles) or 'anon'::regrole = any (polroles)) and coalesce(pg_get_expr(polqual, polrelid), '') !~ 'auth\\.uid|is_admin|my_company')
) j`;

function checkMeta(m) {
  const names = m.tables.map((t) => t.name);
  const isPublic = names.filter((t) => TABLES[t] === "public");
  check("every table is in the rules", [
    ...names.filter((t) => !TABLES[t]).map((t) => `${t}: decide who can see it, then add it`),
    ...Object.keys(TABLES).filter((t) => !names.includes(t)).map((t) => `${t}: in the rules, but not in the database`),
  ]);
  check("row rules are on for every table", m.tables.filter((t) => !t.view && !t.rls).map((t) => t.name));
  check("visitors can read only the public tables", diff(m.reads ?? [], isPublic, "table"));
  check("visitors can write only the two public forms", [
    ...diff(m.writes ?? [], Object.entries(VISITOR_INSERTS).flatMap(([t, cs]) => cs.map((c) => `${t}.${c} INSERT`)), "column"),
    ...(m.deletes ?? []),
  ]);
  check("public views show only the agreed columns", Object.entries(PUBLIC_COLUMNS).flatMap(([t, want]) =>
    diff(m.columns.filter((c) => c.t === t).map((c) => c.c), want, `${t} column`)));
  check("no private column name in a public table", m.columns
    .filter((c) => TABLES[c.t] === "public" && PRIVATE_NAMES.test(c.c)).map((c) => `${c.t}.${c.c}`));
  check("visitors can call only the agreed functions", diff(m.anonFns ?? [], VISITOR_FUNCTIONS, "function"));
  check("signed-in users can call only the agreed functions", diff(m.userFns ?? [], SIGNED_IN_FUNCTIONS, "function"));
  check("new tables and functions start closed", m.defaults ?? []);
  check("visitors cannot list files", m.files ?? []);
}

/* ---------- database: what each person really gets ---------- */

const db = () => new pg.Client({ connectionString: process.env.SUPABASE_DB_URI, ssl: { rejectUnauthorized: false } });

/** Runs SQL as one person, in a transaction that is always rolled back. */
async function as(uid, run) {
  const c = db();
  await c.connect();
  try {
    await c.query("begin");
    await c.query("set local statement_timeout = '20s'");
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
    await c.query("set local role authenticated");
    const attempt = async (sql, params) => {
      await c.query("savepoint s");
      const r = await c.query(sql, params).then((x) => ({ n: x.rowCount, rows: x.rows }), (e) => ({ n: 0, rows: [], error: e.message, code: e.code }));
      await c.query("rollback to savepoint s");
      return r;
    };
    return await run(attempt);
  } finally {
    await c.query("rollback").catch(() => {});
    await c.end();
  }
}

/** Counts rows in every non-public table in one round trip. Closed tables count as 0. */
const countAll = (where) => `do $$ declare t text; w text; n bigint; o jsonb := '{}'; q jsonb := $q$${JSON.stringify(where)}$q$; begin
  for t, w in select * from jsonb_each_text(q) loop
    begin execute format('select count(*) from (select 1 from public.%I where %s limit 1) x', t, w) into n;
    exception when insufficient_privilege then n := 0; end;
    o := o || jsonb_build_object(t, n);
  end loop;
  perform set_config('access.counts', o::text, true);
end $$`;
async function checkPeople(meta) {
  const c = db();
  await c.connect();
  const { rows: [who] } = await c.query(`select
    (select json_build_object('id', p.id, 'co', p.estate_company_id) from profiles p join apartments a on a.estate_company_id = p.estate_company_id
      where p.role = 'partner' limit 1) partner,
    (select id from profiles where role = 'admin' limit 1) admin`);
  await c.end();
  if (!who.partner || !who.admin) return check("test people found", "need one realtor with a listing and one admin");

  const hasCompany = new Set(meta.columns.filter((x) => x.c === "estate_company_id").map((x) => x.t));
  const closed = Object.entries(TABLES).filter(([, who]) => who !== "public");
  const { id, co } = who.partner;
  const counts = async (uid, where) => {
    const cl = db();
    await cl.connect();
    try {
      await cl.query("begin");
      await cl.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
      await cl.query("set local role authenticated");
      return JSON.parse((await cl.query(`${countAll(where)}; select current_setting('access.counts') c`)).at(-1).rows[0].c);
    } finally {
      await cl.query("rollback").catch(() => {});
      await cl.end();
    }
  };
  const leaks = (o) => Object.entries(o).filter(([, n]) => n > 0).map(([t]) => `can read ${t}`);

  const notTheirs = Object.fromEntries(closed.filter(([, w]) => w !== "staff").map(([t, w]) => [t,
    w === "self" ? `id <> '${id}'`
      : w !== "company" ? "true"
      : t === "estate_companies" ? `id <> '${co}'`
      : hasCompany.has(t) ? `estate_company_id is distinct from '${co}'` : "true"]));
  const stranger = "00000000-0000-4000-8000-000000000000";

  await Promise.all([
    counts(stranger, Object.fromEntries(closed.map(([t]) => [t, "true"])))
      .then((o) => check("a signed-in person who is not staff reads nothing private", leaks(o))),
    counts(id, notTheirs).then((o) => check("a realtor reads nothing of other realtors, renters or admins", leaks(o))),
    counts(who.admin, { leads: "true", apartments: "true", customers: "true" })
      .then((o) => check("an admin still reads everything", Object.entries(o).filter(([, n]) => !n).map(([t]) => `cannot read ${t}`))),
    as(id, async (attempt) => {
      const [own, contact, listing] = [
        await attempt("select id from apartments limit 1"),
        await attempt("update estate_companies set contact_phone = contact_phone where id = $1", [co]),
        await attempt("update apartments set title = title where id = (select id from apartments limit 1)"),
      ];
      check("a realtor can still work on their own company and listings", [
        !own.n && `read listings: ${own.error}`, !contact.n && `edit contacts: ${contact.error}`, !listing.n && `edit a listing: ${listing.error}`,
      ]);
      const bad = {
        "make themselves an admin": ["update profiles set role = 'admin' where id = $1", [id]],
        "move to another company": ["update profiles set estate_company_id = (select gen_random_uuid()) where id = $1", [id]],
        "read our notes about them": ["select notes from estate_companies", []],
        "show or hide their company on the site": ["update estate_companies set show_on_site = not coalesce(show_on_site, false) where id = $1", [co]],
        "give a listing another id": ["update apartments set id = gen_random_uuid() where id = (select id from apartments limit 1)", []],
        "change files of another company": ["update storage.objects set name = name where bucket_id = 'apartments' and (storage.foldername(name))[1] <> $1", [co]],
      };
      const did = [];
      for (const [what, [sql, params]] of Object.entries(bad)) if ((await attempt(sql, params)).n) did.push(`can ${what}`);
      check("a realtor cannot change what is not theirs", did);
    }),
  ]);
}

/* ---------- the API, as a visitor on the internet ---------- */

async function checkApi() {
  config({ path: join(root, "website/.env"), quiet: true });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const headers = { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" };
  const reads = await Promise.all(Object.entries(TABLES).map(async ([t, w]) => {
    const r = await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers });
    const rows = r.ok ? await r.json() : [];
    if (w !== "public" && rows.length) return `can read ${t}`;
    if (w === "public" && !r.ok) return `cannot read ${t} (${r.status})`;
  }));
  check("over the internet, a visitor reads only the public tables", reads);
  const buckets = await Promise.all(["apartments", "avatars", "areas"].map(async (b) => {
    const r = await fetch(`${url}/storage/v1/object/list/${b}`, { method: "POST", headers, body: JSON.stringify({ prefix: "", limit: 5 }) });
    if (r.ok && (await r.json()).length) return `can list the files in ${b}`;
  }));
  check("over the internet, a visitor cannot list files", buckets);
}

checkCode();
if (!process.argv.includes("--code")) {
  config({ path: join(root, "scripts/.secret.local"), quiet: true });
  if (!process.env.SUPABASE_DB_URI) {
    console.error("Missing SUPABASE_DB_URI in scripts/.secret.local");
    process.exit(1);
  }
  const c = db();
  await c.connect();
  const meta = (await c.query(META)).rows[0].j;
  await c.end();
  checkMeta(meta);
  await Promise.all([checkPeople(meta), checkApi()]);
}
console.log(failed ? `\n${failed} FAILED` : "\nall passed");
process.exit(failed ? 1 : 0);
