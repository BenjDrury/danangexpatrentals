import Image from "next/image";
import Link from "@/components/Link";
import { Section } from "./Section";
import { T } from "@/components/T";
import { CtaButton } from "../CtaButton";

const HOME_TOPICS = [
  {
    href: "/moving-guide/daily-life",
    title: <T en="Daily life" vi="Cuộc sống hằng ngày" />,
    body: (
      <T
        en="Example day tours with photos — beach mornings, Hội An, Son Tra loops."
        vi="Các lịch trình trong ngày kèm ảnh — buổi sáng ở biển, Hội An, vòng quanh Sơn Trà."
      />
    ),
  },
  {
    href: "/moving-guide/cost-of-living",
    title: <T en="Cost of living" vi="Chi phí sinh hoạt" />,
    body: (
      <T
        en="Housing, food, transport, surf lessons — realistic example prices."
        vi="Nhà ở, ăn uống, đi lại, học lướt sóng — mức giá tham khảo thực tế."
      />
    ),
  },
  {
    href: "/moving-guide/coworking",
    title: <T en="Coworking" vi="Không gian làm việc chung" />,
    body: <T en="Live registry of work spots and desk options." vi="Danh sách cập nhật các địa điểm làm việc và chỗ ngồi." />,
  },
  {
    href: "/moving-guide/activities",
    title: <T en="Things to do" vi="Hoạt động & vui chơi" />,
    body: <T en="Surf, yoga, day trips, and food — with ballpark prices." vi="Lướt sóng, yoga, đi chơi trong ngày và ẩm thực — kèm giá tham khảo." />,
  },
] as const;

export function SectionMovingGuide() {
  return (
    <Section bg="bg-sand/60">
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_40px_rgba(42,42,40,0.05)]">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[240px] bg-sand lg:min-h-full">
            <Image
              src="/danang-my-khe.jpg"
              alt="Da Nang coastline"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 28rem"
            />
          </div>
          <div className="p-7 sm:p-9">
            <p className="text-sm font-medium text-ocean">
              <T en="City guide" vi="Cẩm nang thành phố" />
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">
              <T en="Living in Da Nang" vi="Sống ở Đà Nẵng" />
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              <T
                en="Practical notes beyond the apartment — start with how daily life actually feels."
                vi="Những ghi chú thực tế ngoài căn hộ — bắt đầu từ việc cuộc sống hằng ngày thực sự như thế nào."
              />
            </p>

            <ul className="mt-7 divide-y divide-line border-y border-line">
              {HOME_TOPICS.map((topic) => (
                <li key={topic.href}>
                  <Link
                    href={topic.href}
                    className="group flex items-center justify-between gap-4 py-4 transition"
                  >
                    <div>
                      <h3 className="font-display text-base font-semibold text-charcoal transition group-hover:text-ocean">
                        {topic.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted">{topic.body}</p>
                    </div>
                    <span aria-hidden className="text-muted transition group-hover:text-ocean">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <CtaButton href="/moving-guide/daily-life" variant="primary">
                <T en="Explore daily life" vi="Khám phá cuộc sống hằng ngày" />
              </CtaButton>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
