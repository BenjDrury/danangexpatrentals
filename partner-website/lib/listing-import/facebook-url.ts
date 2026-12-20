/**
 * Facebook post links as partners paste them: group posts, page posts, permalinks, share links,
 * mobile links. Pure; no network.
 */

const HOSTS = /^(?:www\.|m\.|web\.|mbasic\.)?(?:facebook\.com|fb\.com)$/i;

export type FacebookPostLink = {
  /** Cleaned URL to fetch (tracking parameters removed). */
  url: string;
  /** Numeric post id when the URL contains it (not for /share/ links). */
  postId: string | null;
};

export function parseFacebookPostLink(raw: string): FacebookPostLink | null {
  let input = raw.trim();
  if (!input) return null;
  if (!/^https?:\/\//i.test(input)) input = `https://${input}`;
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  if (!HOSTS.test(url.hostname)) return null;

  const path = url.pathname;
  const fromPath =
    path.match(/\/(?:posts|permalink|videos|reel)\/(\d{6,})/)?.[1] ??
    path.match(/\/groups\/[^/]+\/(?:posts|permalink)\/(\d{6,})/)?.[1] ??
    null;
  const fromQuery =
    url.searchParams.get("story_fbid")?.match(/^\d{6,}$/)?.[0] ??
    url.searchParams.get("multi_permalinks")?.match(/^\d{6,}/)?.[0] ??
    url.searchParams.get("fbid")?.match(/^\d{6,}$/)?.[0] ??
    null;
  const isShare = /^\/share\/[a-z]\/[\w-]+/i.test(path);
  const postId = fromPath ?? fromQuery;
  if (!postId && !isShare && !/\/(posts|permalink)\//.test(path)) return null;

  // Keep only the parameters that identify a post.
  const keep = new URLSearchParams();
  for (const key of ["story_fbid", "id", "fbid", "multi_permalinks", "set"]) {
    const value = url.searchParams.get(key);
    if (value) keep.set(key, value);
  }
  const query = keep.toString();
  return {
    url: `https://www.facebook.com${path.replace(/\/+$/, "/")}${query ? `?${query}` : ""}`,
    postId,
  };
}
