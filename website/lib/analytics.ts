"use client";

import { withPostHog } from "@/lib/posthog-client";
import { ANALYTICS_OPT_OUT_COOKIE, COMPANY_GROUP_TYPE } from "@/lib/analytics-constants";

export { COMPANY_GROUP_TYPE };

export type AnalyticsPerson = {
  id: string;
  email?: string | null;
  name?: string | null;
  role?: string | null;
  isAdmin?: boolean;
  companyId?: string | null;
  companyName?: string | null;
};

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;

let adminOptedOut = false;

function cookieOptedOut(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((c) => c === `${ANALYTICS_OPT_OUT_COOKIE}=1`);
}

function isCapturingDisabled(): boolean {
  return adminOptedOut || cookieOptedOut();
}

/** Opt out of all PostHog capture (pageviews, autocapture, custom events). */
export function disableAnalyticsForAdmin(): void {
  adminOptedOut = true;
  withPostHog((posthog) => {
    posthog.opt_out_capturing();
    posthog.reset(true);
  });
}

/**
 * Identify a signed-in partner on the public site.
 * Admins are fully opted out — no identify or events.
 */
export function identifyUser(person: AnalyticsPerson): void {
  if (person.isAdmin || person.role === "admin" || cookieOptedOut()) {
    disableAnalyticsForAdmin();
    return;
  }

  adminOptedOut = false;
  const name = person.name?.trim() || undefined;
  withPostHog((posthog) => {
    posthog.opt_in_capturing();
    posthog.identify(person.id, {
      email: person.email ?? undefined,
      name,
      role: person.role ?? "partner",
      estate_company_id: person.companyId ?? undefined,
      company_name: person.companyName ?? undefined,
    });
    if (person.companyId && person.companyName) {
      posthog.group(COMPANY_GROUP_TYPE, person.companyId, {
        name: person.companyName,
      });
    }
  });
}

/** Public-site event capture — no-ops for admins / opted-out sessions. */
export function capture(event: string, properties?: AnalyticsProperties): void {
  if (isCapturingDisabled()) return;
  // PostHog may load a moment later: keep the time and address of the event itself.
  const timestamp = new Date();
  const $current_url = window.location.href;
  withPostHog((posthog, waited) => {
    if (posthog.has_opted_out_capturing()) return;
    if (waited) posthog.capture(event, { $current_url, ...properties }, { timestamp });
    else posthog.capture(event, properties);
  });
}

/** Clear identity when the shared session ends. */
export function resetAnalytics(): void {
  adminOptedOut = false;
  withPostHog((posthog) => {
    posthog.opt_in_capturing();
    posthog.reset();
  });
}
