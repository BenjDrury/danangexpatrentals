/**
 * When a Partner Studio invite gets its follow-up: a few days after the first message, if the
 * realtor has not replied or signed in. Until then the task waits in Upcoming. If the follow-up gets
 * no answer either, the task comes back once more to ask whether to mark the realtor as lost. Pure.
 */

export const INVITE_FOLLOW_UP_DAYS = 3;
/** Same wait as for renter follow-ups (supabase/64-renter-follow-ups.sql). */
export const GIVE_UP_DAYS = 4;

export type FollowUpState = {
  kind: string;
  claimed: boolean;
  replied: boolean;
  /** Messages we sent them (not notes or system entries). */
  outbound: number;
  lastOutboundAt: string | null;
};

/** ISO date to decide on giving up: they ignored the first message and the follow-up. Else null. */
export function inviteGiveUpDueAt(s: FollowUpState): string | null {
  if (s.kind !== "invite_realtor" || s.claimed || s.replied) return null;
  if (s.outbound < 2 || !s.lastOutboundAt) return null;
  const sent = new Date(s.lastOutboundAt).getTime();
  return Number.isFinite(sent) ? new Date(sent + GIVE_UP_DAYS * 86_400_000).toISOString() : null;
}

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
