"use client";

import { useEffect } from "react";
import { resetAnalytics } from "@/lib/analytics";

/** Only partners and admins have this cookie, so other visitors never download the login code. */
const hasStudioSession = () => /(?:^|; )sb-[^=]*auth-token/.test(document.cookie);

/**
 * Keeps PostHog in sync with the shared Supabase session from partner/admin hosts:
 * partners are identified; admins are opted out; signed-out stays anonymous.
 */
export function AuthAnalytics() {
  useEffect(() => {
    if (!hasStudioSession()) return;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      const [{ createAuthClient }, { syncPostHogIdentity }] = await Promise.all([
        import("@/lib/supabase/auth-client"),
        import("@/lib/analytics-identity"),
      ]);
      if (cancelled) return;
      const {
        data: { subscription },
      } = createAuthClient().auth.onAuthStateChange((event, session) => {
        if (cancelled) return;
        if (event === "SIGNED_OUT") {
          resetAnalytics();
          return;
        }
        if (
          session?.user &&
          (event === "INITIAL_SESSION" ||
            event === "SIGNED_IN" ||
            event === "USER_UPDATED" ||
            event === "TOKEN_REFRESHED")
        ) {
          void syncPostHogIdentity(session.user);
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    })().catch(() => {
      /* Missing Supabase env in local/preview — stay anonymous */
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return null;
}
