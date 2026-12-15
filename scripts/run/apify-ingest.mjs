#!/usr/bin/env node
/**
 * Fetch Facebook group posts via Apify using the settings in Admin → Configuration,
 * dedupe on (source, post_id), store photos durably, and log cost against the
 * monthly budget.
 *
 * Usage (from repo root):
 *   npm run apify-ingest                       # respects enabled flag + interval
 *   npm run apify-ingest -- --force            # ignore enabled flag / interval
 *   npm run apify-ingest -- --dry-run --force  # fetch + print, write no posts
 *   npm run apify-ingest -- --structure-only --dry-run --n=3  # try OpenAI on 3 stored posts, save nothing
 *   npm run apify-ingest -- --no-structure     # fetch only, no OpenAI
 *   npm run apify-ingest -- --alerts-only      # only email newly qualified realtors (add --dry-run to preview)
 *   npm run apify-ingest -- --dry-run --actor=thedoor \
 *       --group='https://www.facebook.com/groups/123/' --author=1000123 --limit=10 --max-cost=0.1
 *
 * Needs scripts/.secret.local: APIFY_TOKEN, SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL),
 * SUPABASE_SERVICE_ROLE_KEY. Run supabase/30-scrape-config.sql first.
 *
 * Cost safety, in order: monthly budget (sum of logged runs) -> per-run cap passed to
 * Apify as maxTotalChargeUsd -> max posts. A run never starts when the month is spent.
 */

import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { mkdirSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import {
  ACTORS,
  buildInput,
  extractContacts,
  matchesSources,
  normalizePost,
} from "./lib/apify-actors.mjs";
import { lookupCompanyId, structurePending } from "./lib/structure.mjs";
import { downloadImage } from "./lib/photos.mjs";
import { sendListingAlerts } from "./lib/listing-alerts.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const scriptsDir = join(__dirname, "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });
config({ path: join(scriptsDir, "secrets") });

const args = process.argv.slice(2);
const flag = (name, fallback = null) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.slice(name.length + 3);
  return args.includes(`--${name}`) ? true : fallback;
};

const dryRun = flag("dry-run") === true;
const force = flag("force") === true;
const structureOnly = flag("structure-only") === true; // skip Apify, only process stored posts
const noStructure = flag("no-structure") === true; // fetch only
const fromDataset = flag("dataset"); // re-import an existing Apify dataset (free, no actor run)
const MIN_IMAGE_BYTES = 25_000;
const MAX_IMAGES_PER_POST = 20;
const POLL_MS = 5000;
const RUN_TIMEOUT_S = 600;

const apifyToken = process.env.APIFY_TOKEN;
const supaUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!apifyToken) die("Missing APIFY_TOKEN in scripts/.secret.local");
if (!supaUrl || !supaKey) die("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in scripts/.secret.local");

const supabase = createClient(supaUrl, supaKey, { auth: { persistSession: false } });

function die(msg) {
  console.error(msg);
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const STARTED_AT = Date.now();
// GitHub cancels the job at 90 min; stop structuring well before that so the run is logged and the rest waits for next time.
const STRUCTURE_DEADLINE = STARTED_AT + 70 * 60 * 1000;

/** fetch that retries network errors and 429/5xx, so one blip does not kill a run (or orphan a paid Apify run). */
async function fetchRetry(url, init = {}, tries = 5) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) });
      if ((res.status === 429 || res.status >= 500) && i < tries) {
        await sleep(2000 * 2 ** (i - 1));
        continue;
      }
      return res;
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(2000 * 2 ** (i - 1));
    }
  }
}

async function apify(path, init = {}) {
  const res = await fetchRetry(`https://api.apify.com/v2${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apifyToken}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  }, init.method === "POST" ? 1 : 5);
  if (!res.ok) throw new Error(`Apify ${res.status} ${path}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/* ---------------- settings, sources, budget ---------------- */

async function loadConfig() {
  const { data: s, error } = await supabase.from("scrape_settings").select("*").eq("id", 1).single();
  if (error) die(`Cannot read scrape_settings (did you run supabase/30-scrape-config.sql?): ${error.message}`);
  const settings = { ...s };

  const modelOverride = flag("model");
  if (modelOverride && modelOverride !== true) settings.openai_model = modelOverride;
  const actorOverride = flag("actor");
  if (actorOverride && actorOverride !== true) settings.actor = actorOverride;
  if (flag("limit") && flag("limit") !== true) settings.max_posts_per_run = Number(flag("limit"));
  if (flag("max-cost") && flag("max-cost") !== true) settings.max_cost_per_run_usd = Number(flag("max-cost"));
  if (!ACTORS[settings.actor]) die(`Unknown actor "${settings.actor}". Use: ${Object.keys(ACTORS).join(", ")}`);

  let sources;
  const group = flag("group");
  if (group && group !== true) {
    const author = flag("author");
    sources = [{ group_url: group, author_facebook_id: author && author !== true ? author : null, id: null }];
  } else {
    const { data, error: e2 } = await supabase.from("scrape_sources").select("*").eq("enabled", true);
    if (e2) die(`Cannot read scrape_sources: ${e2.message}`);
    sources = data || [];
  }
  return { settings, sources };
}

async function monthSpend() {
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const { data, error } = await supabase
    .from("scrape_runs")
    .select("cost_usd")
    .gte("started_at", start.toISOString())
    .neq("status", "skipped");
  if (error) die(`Cannot read scrape_runs: ${error.message}`);
  return (data || []).reduce((sum, r) => sum + Number(r.cost_usd || 0), 0);
}

async function logSkipped(actor, note) {
  console.log(`Skipped: ${note}`);
  await supabase.from("scrape_runs").insert({
    actor,
    status: "skipped",
    note,
    finished_at: new Date().toISOString(),
  });
}

/* ---------------- images ---------------- */

/** Copy the poster's profile picture into our bucket once per author (links expire). */
const authorPictureCache = new Map();
async function storeAuthorPicture(post) {
  if (!post.authorId || !post.authorPicture) return null;
  if (authorPictureCache.has(post.authorId)) return authorPictureCache.get(post.authorId);
  let url = null;
  try {
    const buf = await downloadImage(post.authorPicture, 1000);
    const path = `scraped/authors/${post.authorId}.jpg`;
    const up = await supabase.storage.from("apartments").upload(path, buf, { contentType: "image/jpeg", upsert: true });
    if (up.error) throw up.error;
    url = supabase.storage.from("apartments").getPublicUrl(path).data.publicUrl;
  } catch (e) {
    console.warn(`  profile picture of ${post.authorId} skipped: ${e.message}`);
  }
  authorPictureCache.set(post.authorId, url);
  return url;
}

/* ---------------- main ---------------- */

async function main() {
  const { settings, sources } = await loadConfig();
  const forced = force || flag("group");

  if (flag("alerts-only") === true) return alert(settings);
  if (structureOnly) return runStructureOnly(settings);

  if (!forced && !settings.enabled) return logSkipped(settings.actor, "Scraping is disabled in Configuration.");
  if (!sources.length) return logSkipped(settings.actor, "No enabled sources. Add a group in Configuration.");

  if (!forced) {
    const { data: last } = await supabase
      .from("scrape_runs")
      .select("started_at")
      .eq("status", "succeeded")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (last) {
      const ageDays = (Date.now() - new Date(last.started_at).getTime()) / 86_400_000;
      if (ageDays < settings.interval_days - 0.25) {
        console.log(`Last run was ${ageDays.toFixed(1)} days ago; interval is ${settings.interval_days}. Nothing to do.`);
        return;
      }
    }
  }

  const spent = await monthSpend();
  const monthly = Number(settings.monthly_budget_usd);
  const remaining = monthly - spent;
  console.log(`Month so far: $${spent.toFixed(3)} of $${monthly.toFixed(2)} budget.`);
  if (remaining < 0.02) return logSkipped(settings.actor, `Monthly budget used ($${spent.toFixed(2)} of $${monthly.toFixed(2)}).`);

  const perRunCap = Math.min(Number(settings.max_cost_per_run_usd), remaining);
  const actor = ACTORS[settings.actor];
  const input = buildInput(settings.actor, settings, sources);

  console.log(`Actor ${settings.actor} · ${sources.length} source(s) · cap $${perRunCap.toFixed(2)}${dryRun ? " · DRY RUN" : ""}`);

  const { data: runRow, error: runErr } = await supabase
    .from("scrape_runs")
    .insert({
      actor: settings.actor,
      status: "running",
      max_cost_usd: perRunCap,
      note: dryRun ? "dry-run (no posts saved)" : null,
    })
    .select("id")
    .single();
  if (runErr) die(`Cannot log run: ${runErr.message}`);
  const runId = runRow.id;

  let apifyRunId = null;
  let cost = 0;
  try {
    let run;
    if (fromDataset && fromDataset !== true) {
      console.log(`Re-importing existing Apify dataset ${fromDataset} (no actor run, no Apify charge)`);
      run = { defaultDatasetId: fromDataset };
    } else {
      const started = await apify(
        `/acts/${actor.id}/runs?maxTotalChargeUsd=${perRunCap.toFixed(4)}&timeout=${RUN_TIMEOUT_S}`,
        { method: "POST", body: JSON.stringify(input) }
      );
      apifyRunId = started.data.id;
      await supabase.from("scrape_runs").update({ apify_run_id: apifyRunId }).eq("id", runId);

      run = started.data;
      const deadline = Date.now() + (RUN_TIMEOUT_S + 60) * 1000;
      while (!["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"].includes(run.status)) {
        if (Date.now() > deadline) {
          await apify(`/actor-runs/${apifyRunId}/abort`, { method: "POST" }).catch(() => {});
          throw new Error("Timed out waiting for Apify run");
        }
        await sleep(POLL_MS);
        run = (await apify(`/actor-runs/${apifyRunId}`)).data;
      }
      cost = Number(run.usageTotalUsd || 0);
      if (run.status !== "SUCCEEDED") throw new Error(`Apify run ${run.status}`);

    }

    const itemsRes = await fetchRetry(
      `https://api.apify.com/v2/datasets/${run.defaultDatasetId}/items?clean=true&format=json`,
      { headers: { Authorization: `Bearer ${apifyToken}` } }
    );
    if (!itemsRes.ok) throw new Error(`Dataset fetch ${itemsRes.status}`);
    const items = await itemsRes.json();

    const normalized = items.map(normalizePost).filter(Boolean);
    const seen = new Set();
    const posts = normalized.filter((p) => {
      if (seen.has(p.postId)) return false;
      seen.add(p.postId);
      return matchesSources(p, sources);
    });
    const droppedByFilter = normalized.length - posts.length;

    console.log(
      `Apify returned ${items.length} item(s) · ${posts.length} match your sources` +
        (droppedByFilter ? ` · ${droppedByFilter} from other authors/groups ignored` : "") +
        ` · cost $${cost.toFixed(4)}`
    );

    if (dryRun) {
      mkdirSync(resolve("tmp_fb"), { recursive: true });
      const out = resolve("tmp_fb", `apify-dry-${settings.actor}-${Date.now()}.json`);
      writeFileSync(out, JSON.stringify(posts, null, 2));
      summarise(posts);
      console.log(`Dry run: wrote ${out}`);
      await supabase
        .from("scrape_runs")
        .update({ status: "succeeded", finished_at: new Date().toISOString(), posts_fetched: posts.length, cost_usd: cost })
        .eq("id", runId);
      return;
    }

    const ids = posts.map((p) => p.postId);
    const { data: existing } = ids.length
      ? await supabase.from("scrape_raw_posts").select("post_id").eq("source", "facebook").in("post_id", ids)
      : { data: [] };
    const known = new Set((existing || []).map((r) => r.post_id));
    if (known.size) {
      await supabase
        .from("scrape_raw_posts")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("source", "facebook")
        .in("post_id", [...known]);
    }

    const fresh = posts.filter((p) => !known.has(p.postId));
    let inserted = 0;
    for (const p of fresh) {
      const authorPicture = await storeAuthorPicture(p);
      const contacts = extractContacts(p.text);
      const companyId = await lookupCompanyId(supabase, p.authorId, contacts.phones); // never created here
      const { error } = await supabase.from("scrape_raw_posts").insert({
        source: "facebook",
        post_id: p.postId,
        permalink: p.permalink,
        group_id: p.groupId,
        author_id: p.authorId,
        author_name: p.authorName,
        author_url: p.authorUrl,
        author_picture: authorPicture,
        body: p.text,
        posted_at: p.postedAt,
        images: [],
        source_images: p.images.slice(0, 20),
        photo_count: p.photoCount,
        phones: contacts.phones,
        emails: contacts.emails,
        estate_company_id: companyId,
        run_id: runId,
      });
      if (error) console.warn(`  insert failed for ${p.postId}: ${error.message}`);
      else inserted += 1;
    }

    const srcIds = sources.map((s) => s.id).filter(Boolean);
    if (srcIds.length) await supabase.from("scrape_sources").update({ last_run_at: new Date().toISOString() }).in("id", srcIds);

    await supabase
      .from("scrape_runs")
      .update({
        status: "succeeded",
        finished_at: new Date().toISOString(),
        posts_fetched: posts.length,
        posts_new: inserted,
        cost_usd: cost,
      })
      .eq("id", runId);
    console.log(`Done: ${inserted} new post(s), ${known.size} already known. Month total ≈ $${(spent + cost).toFixed(3)}.`);

    if (settings.auto_structure && !noStructure && settings.max_structure_per_run > 0) {
      await structureAndLog(settings, runId);
    }
    await alert(settings);
  } catch (e) {
    console.error("Run failed:", e.message);
    await supabase
      .from("scrape_runs")
      .update({ status: "failed", finished_at: new Date().toISOString(), cost_usd: cost, error: String(e.message).slice(0, 500) })
      .eq("id", runId);
    process.exitCode = 1;
  }
}

/** Unsent realtors are picked up next time. The exit code makes a scheduled run report the failure. */
async function alert(settings) {
  try {
    await sendListingAlerts({ supabase, settings, dryRun });
  } catch (e) {
    console.warn(`Alerts failed: ${e.message}`);
    process.exitCode = 1;
  }
}

async function structureAndLog(settings, runId) {
  const n = flag("n") && flag("n") !== true ? Number(flag("n")) : settings.max_structure_per_run;
  const st = await structurePending({
    supabase,
    settings,
    apiKey: process.env.OPENAI_API_KEY,
    maxCalls: n,
    dryRun,
    deadline: STRUCTURE_DEADLINE,
  });
  console.log(
    `Structuring: ${st.structured} listing(s), ${st.duplicates} duplicate(s) refreshed, ${st.skipped} skipped · OpenAI $${st.openaiCost.toFixed(4)}` +
      (st.stoppedBy ? ` · stopped: ${st.stoppedBy}` : "")
  );
  if (runId) {
    const { data: cur } = await supabase.from("scrape_runs").select("openai_cost_usd, structured_count, duplicates_count").eq("id", runId).single();
    await supabase
      .from("scrape_runs")
      .update({
        openai_cost_usd: Number(cur?.openai_cost_usd || 0) + st.openaiCost,
        structured_count: (cur?.structured_count || 0) + st.structured,
        duplicates_count: (cur?.duplicates_count || 0) + st.duplicates,
      })
      .eq("id", runId);
  }
  return st;
}

async function runStructureOnly(settings) {
  const { data: runRow, error } = await supabase
    .from("scrape_runs")
    .insert({ actor: "openai", status: "running", note: dryRun ? "structure dry-run (no listings saved)" : "structure only" })
    .select("id")
    .single();
  if (error) die(`Cannot log run: ${error.message}`);
  try {
    await structureAndLog(settings, runRow.id);
    await supabase.from("scrape_runs").update({ status: "succeeded", finished_at: new Date().toISOString() }).eq("id", runRow.id);
    await alert(settings);
  } catch (e) {
    console.error("Structuring failed:", e.message);
    await supabase.from("scrape_runs").update({ status: "failed", finished_at: new Date().toISOString(), error: String(e.message).slice(0, 500) }).eq("id", runRow.id);
    process.exitCode = 1;
  }
}

function summarise(posts) {
  const withPhone = posts.filter((p) => extractContacts(p.text).phones.length).length;
  const photoGap = posts.filter((p) => p.photoCount && p.photoCount > p.images.length).length;
  const authors = new Set(posts.map((p) => p.authorId)).size;
  console.log("--- summary ---");
  console.log(`posts: ${posts.length} · authors: ${authors} · with phone: ${withPhone}`);
  console.log(`photos per post: [${posts.map((p) => p.images.length).join(", ")}]`);
  console.log(`posts with fewer photos than Facebook reports: ${photoGap}`);
  console.log(`dated: ${posts.filter((p) => p.postedAt).length} · permalink: ${posts.filter((p) => p.permalink).length}`);
}

main();
