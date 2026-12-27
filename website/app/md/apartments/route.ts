import type { NextRequest } from "next/server";
import { loadBrowse, loadBrowseFacts } from "@/app/apartments/load";
import { BROWSE_PER_PAGE, browseLink } from "@/lib/apartment-search-params";
import { browseToMarkdown, markdownHeaders } from "@/lib/listing-markdown";

export async function GET(request: NextRequest) {
  const { areas, query, page, offset, initial } = await loadBrowse(
    Promise.resolve(Object.fromEntries(request.nextUrl.searchParams))
  );
  const body = browseToMarkdown({
    query,
    areas,
    page,
    offset,
    homes: initial.apartments,
    total: initial.total,
    facts: await loadBrowseFacts(query),
    perPage: BROWSE_PER_PAGE,
  });
  return new Response(body, { headers: markdownHeaders(browseLink(query, areas, page), 60) });
}
