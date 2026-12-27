import { AREA_HOMES_SHOWN } from "@/app/lib/constants";
import { areaPath } from "@/lib/area-utils";
import { getApartments, getAreaBySlugOrId } from "@/lib/data";
import { homeFacts } from "@/lib/home-facts";
import { lastListingUpdate } from "@/lib/listing-jsonld";
import { areaToMarkdown, markdownHeaders, markdownNotFound } from "@/lib/listing-markdown";
import { mixPartners } from "@/lib/listing-score";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const area = await getAreaBySlugOrId((await params).id);
  if (!area) return markdownNotFound("Area not found");
  const homes = await getApartments({ area_id: area.id });
  const shown = mixPartners(homes, true).slice(0, AREA_HOMES_SHOWN);
  return new Response(areaToMarkdown(area, homeFacts(homes), shown, lastListingUpdate(homes)), {
    headers: markdownHeaders(areaPath(area), 600),
  });
}
