/**
 * Which of our own posts brought a visitor here. Links in a post end in `?utm_source=fb-<group>`
 * (PostHog reads the same tag). The tag stays in this browser for 30 days and is saved as the
 * source of a request, so we can count the requests each post brings.
 */
const STORAGE_KEY = "came-from:v1";
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;

/** Only our own tags: anything else in the address, or in a form, is ignored. */
export function cameFromTag(value: unknown): string | null {
  return typeof value === "string" && /^fb-[a-z0-9-]{1,30}$/.test(value) ? value : null;
}

/** Call once per page load. The latest post wins. */
export function rememberCameFrom(): void {
  try {
    const tag = cameFromTag(new URLSearchParams(window.location.search).get("utm_source"));
    if (tag) localStorage.setItem(STORAGE_KEY, JSON.stringify({ tag, at: Date.now() }));
  } catch {
    /* storage unavailable: the request is saved as "website" */
  }
}

/** Adds the tag to a request form that is about to be sent. */
export function addCameFrom(formData: FormData): void {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as { tag?: unknown; at?: number } | null;
    const tag = cameFromTag(saved?.tag);
    if (tag && Date.now() - (saved?.at ?? 0) < KEEP_MS) formData.set("came_from", tag);
  } catch {
    /* never hold back a request over this */
  }
}
