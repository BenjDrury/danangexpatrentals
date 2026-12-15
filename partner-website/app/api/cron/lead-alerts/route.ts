import { NextResponse, type NextRequest } from "next/server";
import { runLeadAlerts } from "@/lib/lead-alerts";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Daily (see vercel.json): lead emails for every partner, own-listing interest and similar requests.
 * `?lead=<id>` is the instant trigger the website calls for a new lead about a listing: that one
 * lead, own-listing interest only.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const lead = request.nextUrl.searchParams.get("lead");
  if (lead && !UUID.test(lead)) return NextResponse.json({ error: "Bad lead id" }, { status: 400 });
  const result = await runLeadAlerts(lead ? { kinds: ["own"], leadId: lead } : { kinds: ["own", "similar"] });
  return NextResponse.json(result);
}
