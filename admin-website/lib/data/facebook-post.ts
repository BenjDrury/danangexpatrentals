import type { SupabaseClient } from "@supabase/supabase-js";
import { FACEBOOK_GROUPS, pickHomes, type PostHome } from "@/lib/facebook-post";

const DAY = 86_400_000;
const EVERY_DAYS = 7;
/** A home is not posted again for this long. */
const REUSE_AFTER_DAYS = 60;
/** Only homes that were confirmed or reposted this recently. */
const CONFIRMED_WITHIN_DAYS = 14;
const PRICE_USD = [300, 500] as const;
const MIN_HOMES = 3;
const FALLBACK_RATE = 26_000;

const COLUMNS =
  "id, title, public_slug, main_image, estate_company_id, area_id, bedrooms, size_sqm, price_vnd, features, min_lease_months, available_from, last_validity_check, images, description, review_flagged";

export type FacebookPost = { id: string; createdAt: string; homes: PostHome[]; skippedIds: string[]; postedTags: string[] };
type Row = { id: string; created_at: string; apartment_ids: string[]; skipped_ids: string[]; posted_tags: string[] };

const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();

/** Callers check the login (or the cron secret) and pass their client. */
async function candidates(db: SupabaseClient): Promise<PostHome[]> {
  const { data: companies, error } = await db.from("estate_companies").select("id").not("claimed_at", "is", null);
  if (error) throw new Error(error.message);
  const { data, error: listingsError } = await db
    .from("public_listings")
    .select(COLUMNS)
    .in("estate_company_id", (companies ?? []).map((c) => c.id))
    .like("area_id", "DN-%")
    .gte("price_usd", PRICE_USD[0])
    .lte("price_usd", PRICE_USD[1])
    .gt("price_vnd", 0)
    .gte("last_validity_check", daysAgo(CONFIRMED_WITHIN_DAYS))
    .order("last_validity_check", { ascending: false });
  if (listingsError) throw new Error(listingsError.message);
  return (data ?? [])
    .filter((h) => !h.review_flagged && (h.images ?? []).length >= 4 && (h.description ?? "").length >= 80)
    .map(toHome);
}

function toHome(h: Record<string, unknown>): PostHome {
  const { images: _i, description: _d, review_flagged: _r, ...home } = h;
  return { ...home, price_vnd: Number(h.price_vnd), features: h.features ?? [] } as PostHome;
}

async function recentlyPosted(db: SupabaseClient): Promise<Set<string>> {
  const { data, error } = await db
    .from("facebook_posts")
    .select("apartment_ids")
    .gte("created_at", daysAgo(REUSE_AFTER_DAYS))
    .neq("posted_tags", "{}");
  if (error) throw new Error(error.message);
  return new Set((data ?? []).flatMap((r) => r.apartment_ids as string[]));
}

async function latestRow(db: SupabaseClient): Promise<Row | null> {
  const { data, error } = await db.from("facebook_posts").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data as Row | null;
}

/** The current post with its homes as they are on the site now. A home that went offline drops out. */
export async function getFacebookPost(db: SupabaseClient): Promise<FacebookPost | null> {
  const row = await latestRow(db);
  if (!row) return null;
  const { data, error } = await db.from("public_listings").select(COLUMNS).in("id", row.apartment_ids);
  if (error) throw new Error(error.message);
  const byId = new Map((data ?? []).map((h) => [h.id as string, toHome(h)]));
  return {
    id: row.id,
    createdAt: row.created_at,
    homes: row.apartment_ids.flatMap((id) => byId.get(id) ?? []),
    skippedIds: row.skipped_ids,
    postedTags: row.posted_tags,
  };
}

export async function getUsdVndRate(db: SupabaseClient): Promise<number> {
  const { data } = await db.from("app_settings").select("usd_vnd_rate").eq("id", "default").maybeSingle();
  return Number(data?.usd_vnd_rate) || FALLBACK_RATE;
}

/** Requests that came from each group's links, all time. */
export async function getRequestCounts(db: SupabaseClient): Promise<Record<string, number>> {
  const counts = await Promise.all(
    FACEBOOK_GROUPS.map(async (g) => {
      const { count } = await db.from("leads").select("id", { count: "exact", head: true }).eq("source", g.tag);
      return [g.tag, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts);
}

/** Makes a new post with new homes and its task. Older posts that never went out are removed. */
export async function makeFacebookPost(db: SupabaseClient): Promise<{ made: boolean; reason?: string }> {
  const homes = pickHomes(await candidates(db), await recentlyPosted(db));
  if (homes.length < MIN_HOMES) return { made: false, reason: `Only ${homes.length} recently confirmed homes left that were not posted yet.` };

  const { data: created, error } = await db.from("facebook_posts").insert({ apartment_ids: homes.map((h) => h.id) }).select("id").single();
  if (error) throw new Error(error.message);
  const { error: cleanupError } = await db.from("facebook_posts").delete().eq("posted_tags", "{}").neq("id", created.id);
  if (cleanupError) throw new Error(cleanupError.message);

  // One open task at a time: an old one comes back as new, so the daily email mentions it again.
  const task = { title: "Post this week's homes on Facebook", due_at: new Date().toISOString(), reminded_at: null };
  const { data: reopened, error: taskError } = await db.from("admin_tasks").update(task).eq("kind", "facebook_post").is("done_at", null).select("id");
  if (taskError) throw new Error(taskError.message);
  if (!reopened?.length) {
    const { error: insertError } = await db.from("admin_tasks").insert({ ...task, kind: "facebook_post" });
    if (insertError) throw new Error(insertError.message);
  }
  return { made: true };
}

/** For the daily job: does nothing until the last post is a week old. */
export async function makeWeeklyFacebookPost(db: SupabaseClient): Promise<{ made: boolean; reason?: string }> {
  const last = await latestRow(db);
  // Half a day of slack, because the job does not start at the same second every day.
  if (last && Date.now() - Date.parse(last.created_at) < (EVERY_DAYS - 0.5) * DAY) return { made: false, reason: "Not due yet." };
  return makeFacebookPost(db);
}

export async function swapFacebookHome(db: SupabaseClient, postId: string, homeId: string): Promise<{ error?: string }> {
  const post = await getFacebookPost(db);
  if (!post || post.id !== postId) return { error: "There is a newer post. Reload the page." };
  const skipped = [...new Set([...post.skippedIds, homeId])];
  const keep = post.homes.filter((h) => h.id !== homeId);
  const homes = pickHomes(await candidates(db), new Set([...skipped, ...(await recentlyPosted(db))]), keep);
  const { error } = await db.from("facebook_posts").update({ apartment_ids: homes.map((h) => h.id), skipped_ids: skipped }).eq("id", postId);
  if (error) return { error: error.message };
  return homes.length > keep.length ? {} : { error: "Removed. There is no other recently confirmed home to put in its place." };
}

/** Marks one group as posted or not. The task closes when every group has it. */
export async function setFacebookPosted(db: SupabaseClient, postId: string, tag: string, posted: boolean): Promise<{ error?: string }> {
  const row = await latestRow(db);
  if (!row || row.id !== postId) return { error: "There is a newer post. Reload the page." };
  const tags = FACEBOOK_GROUPS.map((g) => g.tag as string).filter((t) => (t === tag ? posted : row.posted_tags.includes(t)));
  const { error } = await db.from("facebook_posts").update({ posted_tags: tags }).eq("id", postId);
  if (error) return { error: error.message };
  if (tags.length === FACEBOOK_GROUPS.length) {
    const { error: taskError } = await db
      .from("admin_tasks")
      .update({ done_at: new Date().toISOString() })
      .eq("kind", "facebook_post")
      .is("done_at", null);
    if (taskError) return { error: taskError.message };
  }
  return {};
}
