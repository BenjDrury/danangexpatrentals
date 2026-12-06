import type { Metadata } from "next";
import { T } from "@/components/T";
import Link from "next/link";
import { ActivitiesRegistry } from "@/app/components/guide/ActivitiesRegistry";
import { CtaButton } from "@/app/components/CtaButton";
import { Section, SectionHero } from "@/app/components/sections";
import { getActivities, getAreas } from "@/lib/data";
import { areaPath } from "@/lib/area-utils";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Things to do in Da Nang — Living guide",
  description:
    "Activity registry for Da Nang: surf lessons, yoga, day trips, food, and outdoors — with typical prices for expats and remote workers.",
  path: "/moving-guide/activities",
});

export default async function ActivitiesRegistryPage() {
  const [activities, areas] = await Promise.all([getActivities(), getAreas()]);
  const areaHrefById = Object.fromEntries(areas.map((a) => [a.id, areaPath(a)]));

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero
        variant="page"
        title={<T en="Activity registry" vi="Danh mục hoạt động" />}
        subtitle={
          <T
            en="Surf, wellness, food, day trips, and outdoor loops — practical ideas with ballpark prices."
            vi="Lướt sóng, sức khỏe, ẩm thực, đi trong ngày và các cung đường ngoài trời — ý tưởng thực tế kèm giá tham khảo."
          />
        }
      />

      <Section bg="bg-foam" className="!pt-4 sm:!pt-6">
        <Link
          href="/moving-guide"
          className="text-sm font-medium text-muted transition hover:text-ocean"
        >
          ← <T en="Living in Da Nang" vi="Sống ở Đà Nẵng" />
        </Link>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted">
          <T
            en="Pulled from our database so we can keep adding verified options. Treat prices as orientation, not quotes."
            vi="Lấy từ cơ sở dữ liệu của chúng tôi để có thể liên tục bổ sung các lựa chọn đã xác minh. Hãy coi giá chỉ là để định hướng, không phải báo giá."
          />
        </p>

        {activities.length > 0 ? (
          <ActivitiesRegistry activities={activities} areaHrefById={areaHrefById} />
        ) : (
          <div className="mt-10 rounded-2xl border border-line bg-white px-6 py-10">
            <p className="text-base leading-relaxed text-muted">
              <T
                en="No activities listed yet. The daily-life guide still covers weekends, errands, and getting settled in Da Nang."
                vi="Chưa có hoạt động nào được liệt kê. Cẩm nang cuộc sống hằng ngày vẫn nói về cuối tuần, việc vặt và cách ổn định cuộc sống ở Đà Nẵng."
              />
            </p>
            <div className="mt-5">
              <CtaButton href="/moving-guide/daily-life" variant="primary">
                <T en="Daily life guide" vi="Cẩm nang cuộc sống hằng ngày" />
              </CtaButton>
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          <CtaButton href="/moving-guide/daily-life" variant="secondary">
            <T en="Daily life guide" vi="Cẩm nang cuộc sống hằng ngày" />
          </CtaButton>
          <CtaButton href="/moving-guide/coworking" variant="secondary">
            <T en="Coworking registry" vi="Danh mục coworking" />
          </CtaButton>
        </div>
      </Section>
    </div>
  );
}
