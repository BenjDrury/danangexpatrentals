/**
 * What a partner may do to a listing's lifecycle, as pure rules. Server actions (Studio and the
 * no-login email links) apply the patches these return; they never decide status rules themselves.
 *
 * Partners can confirm an available listing, mark it reserved or rented, and ask for it to go live
 * again. Only an admin sets a listing to available (see supabase/16-listing-status-approval.sql).
 */

export type ValidityOutcome = "available" | "reserved" | "rented";

export const VALIDITY_OUTCOMES: readonly ValidityOutcome[] = ["available", "reserved", "rented"];

type Patch = Record<string, unknown>;
type Result = { patch: Patch } | { error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** YYYY-MM-DD, or null for empty. Anything else is an error. */
export function parseDateOnly(raw: unknown): string | null | { error: string } {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) return null;
  if (!DATE_RE.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    return { error: "Enter a valid date." };
  }
  return value;
}

export function isValidityOutcome(value: unknown): value is ValidityOutcome {
  return typeof value === "string" && (VALIDITY_OUTCOMES as readonly string[]).includes(value);
}

/** The answer to "is this listing still available?". */
export function validityPatch(input: {
  currentStatus: string | null | undefined;
  outcome: ValidityOutcome;
  /** Only used for "rented". */
  leaseEndsOn?: string | null;
  now?: Date;
}): Result {
  const now = (input.now ?? new Date()).toISOString();
  const current = input.currentStatus ?? "available";

  if (input.outcome === "available" && current !== "available") {
    return { error: "Partners cannot set a listing live — use Request to set live." };
  }

  const patch: Patch = {
    status: input.outcome,
    last_validity_check: now,
    updated_at: now,
  };
  if (input.outcome === "available") patch.last_bumped_at = now;
  if (input.outcome === "rented") patch.lease_ends_on = input.leaseEndsOn ?? null;
  return { patch };
}

/** Change when the current lease ends, on a rented listing. */
export function leaseEndPatch(input: {
  currentStatus: string | null | undefined;
  leaseEndsOn: string | null;
  now?: Date;
}): Result {
  if (input.currentStatus !== "rented") {
    return { error: "Only rented listings have a lease end date." };
  }
  return {
    patch: { lease_ends_on: input.leaseEndsOn, updated_at: (input.now ?? new Date()).toISOString() },
  };
}

/**
 * Rented → pending_review. The unit becomes free the day after the lease ends (or now, when that is
 * past or unknown). An admin approves it like any go-live request.
 */
export function relistPatch(input: {
  currentStatus: string | null | undefined;
  leaseEndsOn: string | null | undefined;
  now?: Date;
}): Result {
  if (input.currentStatus !== "rented" && input.currentStatus !== "reserved") {
    return { error: "Only rented or reserved listings can be relisted." };
  }
  const now = input.now ?? new Date();
  const nowIso = now.toISOString();
  const today = nowIso.slice(0, 10);
  let availableFrom: string | null = null;
  if (input.leaseEndsOn && DATE_RE.test(input.leaseEndsOn)) {
    const next = new Date(`${input.leaseEndsOn}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    const day = next.toISOString().slice(0, 10);
    availableFrom = day > today ? day : null;
  }
  return {
    patch: {
      status: "pending_review",
      available_from: availableFrom,
      lease_ends_on: null,
      live_requested_at: nowIso,
      live_rejection_note: null,
      updated_at: nowIso,
    },
  };
}

/** Everything a partner can do to a listing's lifecycle outside the edit form. */
export type LifecycleAction =
  | { kind: "validity"; outcome: ValidityOutcome; leaseEndsOn?: string | null }
  | { kind: "lease_end"; leaseEndsOn: string | null }
  | { kind: "relist" };

export function lifecyclePatch(
  action: LifecycleAction,
  listing: { status: string | null | undefined; lease_ends_on?: string | null },
  now?: Date,
): Result {
  switch (action.kind) {
    case "validity":
      return validityPatch({ currentStatus: listing.status, outcome: action.outcome, leaseEndsOn: action.leaseEndsOn, now });
    case "lease_end":
      return leaseEndPatch({ currentStatus: listing.status, leaseEndsOn: action.leaseEndsOn, now });
    case "relist":
      return relistPatch({ currentStatus: listing.status, leaseEndsOn: listing.lease_ends_on, now });
  }
}

/** Checks an action that came from a client; dates must be YYYY-MM-DD. */
export function parseLifecycleAction(raw: unknown): LifecycleAction | { error: string } {
  const input = (raw ?? {}) as Record<string, unknown>;
  if (input.kind === "relist") return { kind: "relist" };
  if (input.kind === "lease_end" || input.kind === "validity") {
    const leaseEndsOn = parseDateOnly(input.leaseEndsOn);
    if (leaseEndsOn && typeof leaseEndsOn === "object") return leaseEndsOn;
    if (input.kind === "lease_end") return { kind: "lease_end", leaseEndsOn };
    if (!isValidityOutcome(input.outcome)) return { error: "Invalid outcome." };
    return { kind: "validity", outcome: input.outcome, leaseEndsOn };
  }
  return { error: "Unknown action." };
}
