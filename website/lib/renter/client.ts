import { createServerClient } from "@supabase/ssr";
import { RENTER_COOKIE_MAX_AGE, RENTER_SESSION_COOKIE } from "@/lib/renter/constants";

export type CookieToSet = { name: string; value: string; options?: Record<string, unknown> };

/** Supabase client for the signed-in renter. Works with the public key: the database decides what they see. */
export function renterClient(jar: {
  getAll: () => { name: string; value: string }[];
  setAll: (cookies: CookieToSet[]) => void;
}) {
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: {
      name: RENTER_SESSION_COOKIE,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: RENTER_COOKIE_MAX_AGE,
    },
    cookies: jar,
  });
}
