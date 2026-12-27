import { after, NextResponse, type NextRequest } from "next/server";
import { runLeadAlerts } from "@/lib/lead-alerts";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The website calls this the moment a renter asks about a listing, so its realtor gets the email right away.
 * Open on purpose: it takes only the request's id, emails only the realtor of that listing, once per
 * request and only within a day, and always gives the same answer.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { lead?: unknown } | null;
  const lead = body?.lead;
  if (typeof lead === "string" && UUID.test(lead)) {
    after(async () => {
      const result = await runLeadAlerts({ kinds: ["own"], leadId: lead });
      console.log("Instant lead alert", lead, JSON.stringify(result));
    });
  }
  return NextResponse.json({ ok: true }, { status: 202 });
}
