import { headers } from "next/headers";
import { rateLimited } from "@/lib/api-utils";

export { TOO_MANY } from "@/lib/form-limit-text";

/**
 * How often forms can be sent. The real limits are in the database (supabase/91-limits.sql); this one stops a single
 * sender early, so they cannot use up what everyone shares.
 */
export async function tooManyFromHere(form: string, max: number): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return rateLimited(`form:${form}:${ip}`, max, 10 * 60_000);
}

/** The database said no because of a limit, not because something broke. */
export const refusedByLimit = (error: { message?: string } | null) => /too_many_requests|too_long/.test(error?.message ?? "");
