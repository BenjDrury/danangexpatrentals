/**
 * Actor adapters for the Apify Facebook-group scrapers we support.
 * Each adapter builds the actor input from our settings and normalises an
 * output item into one common post shape, so the actor is just a setting.
 *
 * Verified against real output (thedoor, memo23). nice_dev's output shape is
 * handled tolerantly and should be re-checked after its first real run.
 */

export const ACTORS = {
  nice_dev: { id: "nice_dev~facebook-groups-posts-scraper", serverSideAuthors: true },
  thedoor: { id: "thedoor~facebook-group-post-scraper", serverSideAuthors: false },
  memo23: { id: "memo23~facebook-public-group-posts-scraper", serverSideAuthors: false },
};

export function groupKey(url) {
  const m = String(url || "").match(/facebook\.com\/groups\/([^/?#]+)/i);
  return m ? m[1].toLowerCase() : null;
}

function cleanGroupUrl(url) {
  const key = groupKey(url);
  return key ? `https://www.facebook.com/groups/${key}/` : String(url).trim();
}

/**
 * @param {keyof typeof ACTORS} actor
 * @param {object} s settings row
 * @param {{ group_url: string, author_facebook_id: string | null }[]} sources
 */
export function buildInput(actor, s, sources) {
  const groups = [...new Set(sources.map((x) => cleanGroupUrl(x.group_url)))];
  const authors = [
    ...new Set(sources.map((x) => x.author_facebook_id).filter(Boolean)),
  ];
  // If any source for a group has no author, the group must be read in full.
  const wholeGroup = sources.some((x) => !x.author_facebook_id);

  if (actor === "nice_dev") {
    return {
      startUrls: groups.map((url) => ({ url })),
      ...(authors.length && !wholeGroup ? { onlyAuthors: authors } : {}),
      maxItems: s.max_posts_per_run,
      maxPostsReadPerGroup: s.max_posts_read_per_group,
      postedAfter: `${s.posted_after_days} days`,
      onlyNew: !!s.only_new,
      stateKey: "danang-rentals",
      expandAlbums: !!s.expand_albums,
      skipDuplicatePosts: true,
      skipPostsWithoutText: true,
      extractContacts: false, // priced per hit and we parse phones ourselves
      includeGroupDetails: false,
      includeComments: false,
    };
  }
  if (actor === "thedoor") {
    return {
      url: groups,
      maxPosts: s.max_posts_per_run,
      postsNewerThanDays: s.posted_after_days,
      onlyNewPosts: !!s.only_new,
    };
  }
  if (actor === "memo23") {
    return {
      startUrls: groups.map((url) => ({ url })),
      resultsLimit: s.max_posts_per_run,
      maxItems: s.max_posts_per_run,
      postsNewerThanDays: s.posted_after_days,
    };
  }
  throw new Error(`Unknown actor: ${actor}`);
}

function pick(o, ...keys) {
  for (const k of keys) {
    const v = o?.[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

function looksLikeImage(u) {
  return (
    typeof u === "string" &&
    /^https?:\/\//.test(u) &&
    (/fbcdn|scontent/.test(u) || /\.(jpe?g|png|webp)(\?|$)/i.test(u))
  );
}

/** Pull image URLs (largest first when sizes are known) out of any common shape. */
function collectImages(item) {
  const found = new Map(); // url -> pixel area
  const add = (u, w, h) => {
    if (!looksLikeImage(u)) return;
    const area = (Number(w) || 0) * (Number(h) || 0);
    if (!found.has(u) || found.get(u) < area) found.set(u, area);
  };
  const visit = (x) => {
    if (!x) return;
    if (typeof x === "string") return add(x);
    if (Array.isArray(x)) return x.forEach(visit);
    if (typeof x === "object") {
      add(x.uri, x.width, x.height);
      add(x.photo_image?.uri, x.photo_image?.width, x.photo_image?.height);
      add(x.image?.uri, x.image?.width, x.image?.height);
      add(x.image, x.width, x.height);
      add(x.src);
    }
  };
  for (const key of ["media", "images", "attachments", "photos"]) visit(item[key]);
  return [...found.entries()].sort((a, b) => b[1] - a[1]).map(([u]) => u);
}

function toIso(v) {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  const d = Number.isFinite(n) && n > 1e9 ? new Date(n > 1e12 ? n : n * 1000) : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** @returns {NormalizedPost | null} */
export function normalizePost(item) {
  const user = item.user || item.author || {};
  const permalink = pick(item, "post_url", "url", "postUrl", "permalink") || null;
  const postId =
    String(
      pick(item, "post_id", "legacyId", "postId") ??
        permalink?.match(/(?:permalink|posts)\/(\d+)/)?.[1] ??
        ""
    ) || null;
  if (!postId) return null;

  const groupId =
    pick(item, "group_id", "groupId") ||
    groupKey(pick(item, "group_url", "facebookUrl", "inputUrl", "groupUrl") || permalink) ||
    null;
  const authorId = pick(user, "id", "userId") || pick(item, "author_id", "authorId") || null;
  const authorUrl = pick(user, "profileUrl", "url") || pick(item, "user_url") || null;
  const images = collectImages(item);
  const declared = Number(pick(item, "photo_count", "photoCount", "photosCount"));

  return {
    postId,
    permalink,
    groupId: groupId ? String(groupId).toLowerCase() : null,
    authorId: authorId ? String(authorId) : null,
    authorName: pick(user, "name") || pick(item, "user_name", "authorName") || null,
    authorUrl,
    authorPicture: pick(user, "profilePicture", "profilePic", "avatar", "picture") || null,
    text: String(pick(item, "text", "message", "content", "postText") || "").trim(),
    postedAt: toIso(
      pick(item, "time", "postedAt", "creation_timestamp", "creation_time", "timestamp", "createdAt")
    ),
    images,
    photoCount: Number.isFinite(declared) && declared > 0 ? declared : images.length || null,
  };
}

/** Keep only posts matching a source (group + optional author). */
export function matchesSources(post, sources) {
  return sources.some((s) => {
    const g = groupKey(s.group_url);
    if (g && post.groupId && g !== post.groupId) return false;
    if (s.author_facebook_id && s.author_facebook_id !== post.authorId) return false;
    return true;
  });
}

/* ---------- contact extraction (Vietnam-aware) ---------- */

export function normalizeVnPhone(raw) {
  let d = String(raw).replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("84") && (d.length === 11 || d.length === 12)) return `+${d}`;
  if (d.startsWith("0") && d.length === 10) return `+84${d.slice(1)}`;
  return null;
}

export function extractContacts(text) {
  const phones = new Set();
  const re = /(?:\+?84|0)[\s.\-]?\d{2,3}[\s.\-]?\d{3}[\s.\-]?\d{3,4}/g;
  for (const m of text.matchAll(re)) {
    const p = normalizeVnPhone(m[0]);
    if (p) phones.add(p);
  }
  const emails = new Set(
    (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).map((e) =>
      e.toLowerCase()
    )
  );
  return { phones: [...phones], emails: [...emails] };
}

/**
 * @typedef {{ postId: string, permalink: string | null, groupId: string | null,
 *  authorId: string | null, authorName: string | null, authorUrl: string | null,
 *  text: string, postedAt: string | null, images: string[], photoCount: number | null }} NormalizedPost
 */
