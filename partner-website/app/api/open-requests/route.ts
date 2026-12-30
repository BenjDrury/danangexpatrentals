import { NextResponse } from "next/server";
import { getOpenRequests } from "@/lib/data/open-requests";

export const dynamic = "force-dynamic";

/** Open to everyone: the website shows this list on its public page for realtors and owners. */
export async function GET() {
  const requests = await getOpenRequests();
  if (!requests) return NextResponse.json({ error: "Not available." }, { status: 503 });
  return NextResponse.json({ requests }, { headers: { "cache-control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
