import type { Metadata } from "next";
import { T } from "@/components/T";
import Link from "next/link";
import Image from "next/image";
import { getGuideArticlesForHub } from "../lib/living-guide";
import { getGuideVi } from "../lib/living-guide.vi";
import { CtaButton } from "../components/CtaButton";
import { Section, SectionHero } from "../components/sections";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Living in Da Nang — Guide",
  description:
    "A practical guide for expats and remote workers living in Da Nang: daily life tours, cost of living, neighbourhoods, visas, coworking, and activities.",
  path: "/moving-guide",
});

const REGISTRIES = [
  {
    href: "/moving-guide/coworking",
    title: "Coworking registry",
    summary: "Café circuits, day passes, and quieter monthly desks — updated from our database.",
    titleVi: "Danh mục coworking",
    summaryVi: "Các tuyến quán cà phê, vé theo ngày và bàn thuê theo tháng yên tĩnh hơn — cập nhật từ cơ sở dữ liệu của chúng tôi.",
  },
  {
    href: "/moving-guide/activities",
    title: "Activity registry",
    summary: "Surf, wellness, food, day trips, and outdoor loops with ballpark prices.",
    titleVi: "Danh mục hoạt động",
    summaryVi: "Lướt sóng, sức khỏe, ẩm thực, đi trong ngày và các cung đường ngoài trời kèm giá tham khảo.",
  },
] as const;

export default function MovingGuidePage() {
  const articles = getGuideArticlesForHub();
  const dailyLife = articles[0]?.slug === "daily-life" ? articles[0] : null;
  const rest = dailyLife ? articles.slice(1) : articles;

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero
        variant="page"
        title={<T en="Living in Da Nang" vi="Sống ở Đà Nẵng" />}
        subtitle={
          <T
            en="Practical notes for international residents — useful whether you’re staying a few months or making it home."
            vi="Những ghi chép thực tế cho cư dân quốc tế — hữu ích dù bạn ở vài tháng hay biến nơi này thành nhà."
          />
        }
      />

      <Section bg="bg-foam">
        <div className="mx-auto max-w-3xl">
          {dailyLife && (
            <Link
              href={`/moving-guide/${dailyLife.slug}`}
              className="group mb-12 block overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_40px_rgba(42,42,40,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_44px_rgba(42,42,40,0.08)]"
            >
              <div className="relative aspect-[16/9] bg-sand">
                <Image
                  src="/danang-my-khe.jpg"
                  alt="Daily life on Da Nang’s coastline / Cuộc sống thường ngày bên bờ biển Đà Nẵng"
                  fill
                  className="object-cover transition duration-700 ease-soft group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 100vw, 48rem"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 to-transparent p-5 pt-16 sm:p-7 sm:pt-20">
                  <p className="text-sm font-medium text-white/90"><T en="Start here" vi="Bắt đầu từ đây" /></p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
                    <T en={dailyLife.hubLabel} vi={getGuideVi(dailyLife.slug)?.hubLabel ?? dailyLife.hubLabel} />
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                    <T en={dailyLife.summary} vi={getGuideVi(dailyLife.slug)?.summary ?? dailyLife.summary} />
                  </p>
                </div>
              </div>
            </Link>
          )}

          <p className="text-sm font-medium text-ocean"><T en="More topics" vi="Thêm chủ đề" /></p>
          <p className="mt-2 text-lg leading-relaxed text-muted">
            <T
              en="Costs, neighbourhoods, visas, remote work — plus live registries for coworking and activities."
              vi="Chi phí, khu vực, visa, làm việc từ xa — cùng các danh mục cập nhật về coworking và hoạt động."
            />
          </p>

          </div>
          <ul className="mx-auto mt-8 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/moving-guide/${article.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_6px_24px_rgba(42,42,40,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_44px_rgba(42,42,40,0.08)]"
                >
                  <div className="relative aspect-[16/10] bg-sand">
                    {article.heroImage && (
                      <Image
                        src={article.heroImage.src}
                        alt={getGuideVi(article.slug)?.heroAlt ?? article.heroImage.alt}
                        fill
                        sizes="(min-width: 1024px) 330px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                        style={{ objectPosition: article.heroImage.position ?? "50% 50%" }}
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-lg font-semibold tracking-tight text-charcoal transition group-hover:text-ocean">
                      <T en={article.hubLabel} vi={getGuideVi(article.slug)?.hubLabel ?? article.hubLabel} />
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted"><T en={article.summary} vi={getGuideVi(article.slug)?.summary ?? article.summary} /></p>
                    <span className="mt-4 text-sm font-semibold text-ocean"><T en="Read guide →" vi="Đọc cẩm nang →" /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-auto max-w-3xl">
          <p className="mt-14 text-sm font-medium text-ocean"><T en="Live registries" vi="Danh mục cập nhật" /></p>
          <p className="mt-2 text-base leading-relaxed text-muted">
            <T en="Database-backed lists we can keep expanding — not just static guide copy." vi="Các danh sách dựa trên cơ sở dữ liệu mà chúng tôi có thể liên tục mở rộng — không chỉ là nội dung cẩm nang cố định." />
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {REGISTRIES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex items-center justify-between gap-4 py-6 transition"
                >
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-charcoal transition group-hover:text-ocean">
                      <T en={item.title} vi={item.titleVi} />
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted"><T en={item.summary} vi={item.summaryVi} /></p>
                  </div>
                  <span aria-hidden className="text-muted transition group-hover:text-ocean">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-14 text-center">
            <p className="text-lg text-muted">
              <T en="Looking for a place to stay? We’ll help you find a verified home." vi="Bạn đang tìm nơi ở? Chúng tôi sẽ giúp bạn tìm một căn nhà đã được xác minh." />
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <CtaButton href="/contact" variant="primary">
                <T en="Get matched" vi="Nhờ chúng tôi tìm nhà" />
              </CtaButton>
              <CtaButton href="/apartments" variant="secondary">
                <T en="Browse apartments" vi="Xem căn hộ" />
              </CtaButton>
              <CtaButton href="/areas" variant="secondary">
                <T en="Neighbourhoods" vi="Các khu vực" />
              </CtaButton>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
