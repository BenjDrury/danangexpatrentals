import { parseMoveDate } from "./lead-fit";

/**
 * When a renter leaves the "interested in your area" list. Only the renter's own words count: a new
 * request, a chat message or an email. Our follow-ups do not keep a silent renter up.
 *
 * - a move-in date still ahead: they stay
 * - a move-in date that has passed: a week after it, or a week after they last wrote, whichever is later
 * - "asap", or no date we can read: 14 days after they last wrote
 */
export const SILENT_DAYS = 14;
export const AFTER_MOVE_DATE_DAYS = 7;

const DAY = 86_400_000;

export type FreshnessRequest = { createdAt: string; moveDate: string | null };

/** The day they want to move in, in ms. Null for "asap" and for text we cannot read. */
function moveDay(r: FreshnessRequest): number | null {
  const day = parseMoveDate(r.moveDate, new Date(r.createdAt));
  if (!day || day === new Date(r.createdAt).toISOString().slice(0, 10)) return null;
  // "end of February" names a month but no day, and reads as the 1st: give them the whole month.
  if (day.endsWith("-01") && !/\b0?1(st)?\b/i.test(r.moveDate ?? "")) {
    const d = new Date(`${day}T00:00:00Z`);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0);
  }
  return Date.parse(`${day}T00:00:00Z`);
}

/** All open requests of one person, and when they last wrote to us (besides those requests). */
export function isStillLooking(requests: FreshnessRequest[], lastWroteAt: string | null, now = Date.now()): boolean {
  if (!requests.length) return false;
  const heard = Math.max(...requests.map((r) => Date.parse(r.createdAt)), lastWroteAt ? Date.parse(lastWroteAt) : 0);
  return requests.some((r) => {
    const move = moveDay(r);
    if (move == null) return now <= heard + SILENT_DAYS * DAY;
    return now <= Math.max(move + DAY, heard) + AFTER_MOVE_DATE_DAYS * DAY;
  });
}
