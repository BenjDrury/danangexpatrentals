import type { Metadata } from "next";
import { searchPlace } from "@/lib/apartment-search-params";
import { areaPath } from "@/lib/area-utils";
import { getAreaBySlugOrId } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";

export { default, generateStaticParams } from "@/app/areas/[id]/page";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const area = await getAreaBySlugOrId((await params).id);
  if (!area) return { title: "Không tìm thấy khu vực" };
  const place = searchPlace(area.id).vi;
  return buildPageMetadata({
    lang: "vi",
    title: `Căn hộ cho thuê tại ${place}: nhà và cẩm nang khu vực`,
    description: `Căn hộ và nhà cho thuê tại ${place}, có ảnh, giá chào thuê và bản đồ, cùng giá thuê tham khảo và tiện ích quanh khu. Miễn phí cho người thuê.`,
    path: areaPath(area),
    image: area.images?.find((url) => Boolean(url?.trim())) ?? null,
  });
}
