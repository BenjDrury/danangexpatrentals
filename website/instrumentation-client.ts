import type { CaptureResult } from "posthog-js";
import { ANALYTICS_OPT_OUT_COOKIE } from "@/lib/analytics-constants";
import { rememberCameFrom } from "@/lib/came-from";
import { loadPostHogWhenIdle } from "@/lib/posthog-client";
import { getSharedCookieDomain } from "@/lib/shared-cookie-domain";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

if (!token && process.env.NODE_ENV !== "production") {
  console.warn(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, " +
      "this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

function isOptedOutByCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((c) => c === `${ANALYTICS_OPT_OUT_COOKIE}=1`);
}

const CONFIRM_PATH = "/sign-in/confirm";

/** Sign-in links carry a one-time token in the address: keep it out of analytics and recordings. */
function hideLoginToken(event: CaptureResult | null): CaptureResult | null {
  if (!event) return event;
  if (event.event === "$snapshot" && window.location.pathname === CONFIRM_PATH) return null;
  for (const props of [event.properties, event.$set, event.$set_once]) {
    for (const key in props) {
      if (typeof props[key] === "string") props[key] = props[key].replace(/token_hash=[^&#]+/g, "token_hash=hidden");
    }
  }
  return event;
}

rememberCameFrom();

if (token) {
  loadPostHogWhenIdle((posthog) => {
    const optedOut = isOptedOutByCookie();
    posthog.init(token, {
      api_host: "/ingest",
      ui_host: "https://eu.posthog.com",
      defaults: "2026-01-30",
      capture_exceptions: !optedOut,
      opt_out_capturing_by_default: optedOut,
      cross_subdomain_cookie: Boolean(getSharedCookieDomain()),
      before_send: hideLoginToken,
      debug: process.env.NODE_ENV === "development",
    });
  });
}
