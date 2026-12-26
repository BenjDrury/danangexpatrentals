import type { Metadata } from "next";
import { T } from "@/components/T";
import Link from "@/components/Link";
import { CoworkingRegistry } from "@/app/components/guide/CoworkingRegistry";
import { CtaButton } from "@/app/components/CtaButton";
import { Section, SectionHero } from "@/app/components/sections";
import { getAreas, getCoworkingSpaces } from "@/lib/data";
import { areaPath } from "@/lib/area-utils";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Coworking in Da Nang — Living guide",
  description:
    "Coworking and laptop-friendly work spots in Da Nang for remote workers — day passes, monthly desks, and neighbourhood notes.",
  path: "/moving-guide/coworking",
});

export default async function CoworkingRegistryPage() {
  const [spaces, areas] = await Promise.all([getCoworkingSpaces(), getAreas()]);
  const areaHrefById = Object.fromEntries(areas.map((a) => [a.id, areaPath(a)]));

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero
        variant="page"
        title={<T en="Coworking registry" vi="Danh mục coworking" />}
        subtitle={
          <T
            en="Places and patterns for getting work done in Da Nang — from café circuits to quieter monthly desks."
            vi="Những địa điểm và cách làm việc hiệu quả ở Đà Nẵng — từ các tuyến quán cà phê đến bàn thuê theo tháng yên tĩnh hơn."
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
            en="Entries come from our database and will grow as we add more spots. Prices are approximate — always confirm with the venue."
            vi="Các mục lấy từ cơ sở dữ liệu của chúng tôi và sẽ tăng thêm khi chúng tôi bổ sung thêm địa điểm. Giá chỉ mang tính tham khảo — hãy luôn xác nhận với địa điểm."
          />
        </p>

        {spaces.length > 0 ? (
          <CoworkingRegistry spaces={spaces} areaHrefById={areaHrefById} />
        ) : (
          <div className="mt-10 rounded-2xl border border-line bg-white px-6 py-10">
            <p className="text-base leading-relaxed text-muted">
              <T
                en="No coworking spots listed yet. Meanwhile, our remote-work guide covers café circuits and how people actually work from Da Nang."
                vi="Chưa có địa điểm coworking nào được liệt kê. Trong lúc đó, hướng dẫn làm việc từ xa của chúng tôi nói về các tuyến quán cà phê và cách mọi người thực sự làm việc ở Đà Nẵng."
              />
            </p>
            <div className="mt-5">
              <CtaButton href="/moving-guide/remote-work" variant="primary">
                <T en="Remote work tips" vi="Mẹo làm việc từ xa" />
              </CtaButton>
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          <CtaButton href="/moving-guide/remote-work" variant="secondary">
            <T en="Remote work tips" vi="Mẹo làm việc từ xa" />
          </CtaButton>
          <CtaButton href="/moving-guide/activities" variant="secondary">
            <T en="Activity registry" vi="Danh mục hoạt động" />
          </CtaButton>
        </div>
      </Section>
    </div>
  );
}
