import { T } from "@/components/T";
import { PopularSearches } from "@/app/components/PopularSearches";
import { CONTENT_CONTAINER } from "@/app/lib/constants";
import { getAreas } from "@/lib/data";
import { SimilarHomes } from "./SimilarHomes";

/** A listing that has come off the site. Many visitors arrive here from old search and ChatGPT links. */
export default async function ListingGone() {
  const areas = await getAreas();
  return (
    <div className="min-h-screen bg-foam pb-24 pt-24 sm:pt-28">
      <div className={CONTENT_CONTAINER}>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en="This home has come off the list" vi="Căn nhà này đã được gỡ khỏi danh sách" />
        </h1>
        <p className="mt-2 max-w-2xl text-muted">
          <T en="Here are similar homes you can ask about today." vi="Dưới đây là những căn tương tự bạn có thể hỏi ngay hôm nay." />
        </p>
        <SimilarHomes areas={areas.map(({ id, name, canonical_area_name }) => ({ id, name, canonical_area_name }))} />
        <h2 className="mt-14 font-display text-2xl font-semibold tracking-tight text-charcoal">
          <T en="Popular searches" vi="Tìm kiếm phổ biến" />
        </h2>
        <div className="mt-6">
          <PopularSearches areas={areas} source="listing_gone" />
        </div>
      </div>
    </div>
  );
}
