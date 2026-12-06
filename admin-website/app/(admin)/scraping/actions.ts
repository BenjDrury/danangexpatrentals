"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

export type SaveState = { error: string | null; saved: boolean };

const ACTORS = new Set(["nice_dev", "thedoor", "memo23"]);
const OPENAI_MODELS = new Set(["gpt-4o-mini", "gpt-4.1-mini", "gpt-5-mini", "gpt-4o"]);

function num(v: FormDataEntryValue | null, min: number, max: number, fallback: number) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export async function saveScrapeSettings(_: SaveState, fd: FormData): Promise<SaveState> {
  if (!(await requireAdmin())) return { error: "Unauthorized.", saved: false };
  const actor = String(fd.get("actor") ?? "");
  if (!ACTORS.has(actor)) return { error: "Unknown scraper.", saved: false };

  const row = {
    id: 1,
    enabled: fd.get("enabled") === "on",
    actor,
    interval_days: Math.round(num(fd.get("interval_days"), 1, 30, 2)),
    posted_after_days: Math.round(num(fd.get("posted_after_days"), 1, 365, 14)),
    only_new: fd.get("only_new") === "on",
    expand_albums: fd.get("expand_albums") === "on",
    max_posts_per_run: Math.round(num(fd.get("max_posts_per_run"), 1, 5000, 100)),
    max_posts_read_per_group: Math.round(num(fd.get("max_posts_read_per_group"), 1, 20000, 300)),
    max_cost_per_run_usd: num(fd.get("max_cost_per_run_usd"), 0.05, 1000, 0.5),
    monthly_budget_usd: num(fd.get("monthly_budget_usd"), 0, 100000, 5),
    target_listings_per_company: Math.round(num(fd.get("target_listings_per_company"), 1, 100, 10)),
    openai_model: OPENAI_MODELS.has(String(fd.get("openai_model"))) ? String(fd.get("openai_model")) : "gpt-4.1-mini",
    max_structure_per_run: Math.round(num(fd.get("max_structure_per_run"), 0, 1000, 40)),
    openai_monthly_budget_usd: num(fd.get("openai_monthly_budget_usd"), 0, 100000, 2),
    auto_structure: fd.get("auto_structure") === "on",
    updated_at: new Date().toISOString(),
  };

  const supabase = await createClient();
  const { error } = await supabase.from("scrape_settings").upsert(row);
  if (error) return { error: error.message, saved: false };
  revalidatePath("/scraping");
  return { error: null, saved: true };
}

function cleanGroupUrl(raw: string): string | null {
  const m = raw.trim().match(/facebook\.com\/groups\/([^/?#\s]+)/i);
  return m ? `https://www.facebook.com/groups/${m[1]}/` : null;
}

export async function addScrapeSource(fd: FormData) {
  if (!(await requireAdmin())) return;
  const url = cleanGroupUrl(String(fd.get("group_url") ?? ""));
  if (!url) return;
  const authorRaw = String(fd.get("author") ?? "").trim();
  // Accept a numeric id or a /groups/<id>/user/<id> link.
  const author = authorRaw.match(/(\d{5,})\s*\/?$/)?.[1] ?? (/^\d+$/.test(authorRaw) ? authorRaw : null);
  const label = String(fd.get("label") ?? "").trim() || null;

  const supabase = await createClient();
  await supabase.from("scrape_sources").insert({
    group_url: url,
    author_facebook_id: author,
    label,
  });
  revalidatePath("/scraping");
}

export async function toggleScrapeSource(fd: FormData) {
  if (!(await requireAdmin())) return;
  const id = String(fd.get("id") ?? "");
  const enabled = fd.get("enabled") === "true";
  const supabase = await createClient();
  await supabase.from("scrape_sources").update({ enabled: !enabled }).eq("id", id);
  revalidatePath("/scraping");
}

export async function removeScrapeSource(fd: FormData) {
  if (!(await requireAdmin())) return;
  const supabase = await createClient();
  await supabase.from("scrape_sources").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/scraping");
}
