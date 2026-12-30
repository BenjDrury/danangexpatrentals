import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { VIEW_AS_COOKIE } from "@/lib/renter/constants";
import { createRenterClient } from "@/lib/renter/session";

/**
 * An admin looks at the renter pages as one renter (supabase/94-admin-view-renter.sql). View-only: the actions of these
 * pages use the renter login, which an admin does not have. The login is the one the partner and admin apps share.
 */

/** The database client of the signed-in admin, or null. Checked with the auth server. */
export const requireAdmin = cache(async function requireAdmin(): Promise<SupabaseClient | null> {
  const jar = (await cookies()).getAll();
  if (!jar.some((c) => /^sb-.+-auth-token/.test(c.name))) return null;
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    // The middleware refreshes this login and stores the new cookies.
    { cookies: { getAll: () => jar, setAll: () => undefined } },
  );
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: admin } = await supabase.rpc("is_admin");
  return admin === true ? supabase : null;
});

/** The renter an admin is looking at, or null. Everyone else can set the cookie, but it does nothing for them. */
export async function viewedRenter(): Promise<string | null> {
  const email = (await cookies()).get(VIEW_AS_COOKIE)?.value;
  return email && (await requireAdmin()) ? email : null;
}

type Args = { p_cutoff?: string; p_chat?: string; p_lang?: string | null };
const OWN = { chats: "my_chats", messages: "my_chat_messages", requests: "my_renter_requests" } as const;

/** The data of a renter page: of the signed-in renter, or of the one an admin is looking at. */
export async function renterData(what: keyof typeof OWN, args: Args = {}) {
  const email = await viewedRenter();
  const admin = email ? await requireAdmin() : null;
  return admin
    ? admin.rpc("admin_view_renter", { p_email: email, p_what: what, ...args })
    : (await createRenterClient()).rpc(OWN[what], args);
}

export type RenterChoice = { email: string; lastAt: string; requests: number; chats: number; unread: number };

/** Every renter an admin can look at, the latest first. */
export async function getRenterChoices(): Promise<RenterChoice[] | null> {
  const admin = await requireAdmin();
  if (!admin) return null;
  const { data, error } = await admin.rpc("admin_renters");
  if (error) {
    console.error("admin_renters:", error.message);
    return null;
  }
  return (data as { email: string; last_at: string; requests: number; chats: number; unread: number }[]).map((r) => ({
    email: r.email, lastAt: r.last_at, requests: r.requests, chats: r.chats, unread: r.unread,
  }));
}
