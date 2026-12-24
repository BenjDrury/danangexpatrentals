import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { renterClient } from "@/lib/renter/client";
import { RENTER_COOKIE_MAX_AGE, RENTER_HINT_COOKIE, RENTER_SESSION_COOKIE, hasRenterCookie } from "@/lib/renter/constants";

export async function createRenterClient() {
  const jar = await cookies();
  return renterClient({
    getAll: () => jar.getAll(),
    setAll(toSet) {
      try {
        toSet.forEach(({ name, value, options }) => jar.set(name, value, options));
      } catch {
        // Server components cannot set cookies; the middleware refreshes the session for them.
      }
    },
  });
}

/** Partners and admins sign in to their own apps; their accounts are not used here. */
export async function isStaffAccount(supabase: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (error) return true;
  return data?.role === "admin" || data?.role === "partner";
}

export type Renter = { id: string; email: string };

/** The signed-in renter, checked with the auth server, or null. */
export const getRenter = cache(async function getRenter(): Promise<Renter | null> {
  if (!hasRenterCookie((await cookies()).getAll())) return null;
  const supabase = await createRenterClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email || !data.user.email_confirmed_at) return null;
  if (await isStaffAccount(supabase, data.user.id)) return null;
  return { id: data.user.id, email: data.user.email };
});

/** Server actions only. */
export async function setSignedInHint() {
  (await cookies()).set(RENTER_HINT_COOKIE, "1", { path: "/", sameSite: "lax", maxAge: RENTER_COOKIE_MAX_AGE });
}

/** Server actions only. Ends this device's session and removes its cookies, whatever the auth server says. */
export async function endRenterSession() {
  const supabase = await createRenterClient();
  await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  const jar = await cookies();
  for (const c of jar.getAll()) {
    if (c.name === RENTER_HINT_COOKIE || c.name.startsWith(RENTER_SESSION_COOKIE)) jar.delete(c.name);
  }
}
