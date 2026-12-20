/**
 * When a Partner Studio invite gets its follow-up: a few days after the first message, if the
 * realtor has not replied or signed in. Until then the task waits in Upcoming. Pure.
 */

export const INVITE_FOLLOW_UP_DAYS = 3;

export type FollowUpState = {
  kind: string;
  claimed: boolean;
  replied: boolean;
  /** Messages we sent them (not notes or system entries). */
  outbound: number;
  lastOutboundAt: string | null;
};

/** ISO date the follow-up is due, or null when no follow-up is waiting. */
export function inviteFollowUpDueAt(s: FollowUpState): string | null {
  if (s.kind !== "invite_realtor" || s.claimed || s.replied) return null;
  if (s.outbound !== 1 || !s.lastOutboundAt) return null;
  const sent = new Date(s.lastOutboundAt).getTime();
  if (!Number.isFinite(sent)) return null;
  return new Date(sent + INVITE_FOLLOW_UP_DAYS * 86_400_000).toISOString();
}

/** The later of two optional ISO dates. */
export function laterDate(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}
