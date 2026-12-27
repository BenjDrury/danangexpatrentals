import { apartmentPath } from "@/lib/area-utils";
import { getApartmentById, getAreaById, getOtherOffers, getPublicRealtor } from "@/lib/data";
import { listingToMarkdown, markdownHeaders, markdownNotFound } from "@/lib/listing-markdown";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await getApartmentById((await params).id);
  if (!a) return markdownNotFound("This home is no longer listed");
  const [area, realtor, offers] = await Promise.all([
    getAreaById(a.area_id),
    getPublicRealtor(a.estate_company_id),
    getOtherOffers(a),
  ]);
  return new Response(listingToMarkdown(a, area, realtor, offers), { headers: markdownHeaders(apartmentPath(a), 60) });
}
