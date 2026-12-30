import type { OpenRequest } from "types";
import { partnerAppUrl } from "@/lib/renter/login-link";

/** Open renter requests without anything personal. Partner Studio's server puts them together. Null: could not load. */
export async function getOpenRequests(): Promise<OpenRequest[] | null> {
  try {
    const res = await fetch(`${partnerAppUrl()}/api/open-requests`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`open requests: ${res.status}`);
    return ((await res.json()) as { requests: OpenRequest[] }).requests;
  } catch (error) {
    // While building there is no older page to keep. Later, failing keeps the last good one.
    if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production") return null;
    throw error;
  }
}
