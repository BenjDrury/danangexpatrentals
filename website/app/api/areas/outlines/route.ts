import { areaOutlines } from "@/lib/area-map";
import { getAreas } from "@/lib/data";

/** Area borders for the maps. The same for everyone, so it is built ahead. */
export const revalidate = 3600;

export async function GET() {
  return Response.json({ outlines: areaOutlines(await getAreas()) });
}
