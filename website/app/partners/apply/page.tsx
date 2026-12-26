import type { Metadata } from "next";
import Link from "@/components/Link";
import { PartnerApplyForm } from "./PartnerApplyForm";
import { Section, SectionHero } from "@/app/components/sections";
import { TrackedLink } from "@/app/components/TrackedLink";
import { T } from "@/components/T";
import { getAreas } from "@/lib/data";
import { breadcrumbJsonLd, buildPageMetadata, partnerProgramJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Apply to partner",
  description:
    "Realtors and owners: apply to work with Da Nang Expat Rentals directly. We introduce international renters to agents and owners with available apartments.",
  path: "/partners/apply",
});

export const revalidate = 300;

export default async function PartnerApplyPage() {
  const areas = await getAreas();
  const areaOptions = areas
    .map((a) => ({ id: a.id, name: a.name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="min-h-screen bg-foam">
      {[
        partnerProgramJsonLd(),
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "For realtors & owners", path: "/partners" },
          { name: "Apply to partner", path: "/partners/apply" },
        ]),
      ].map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <SectionHero
        variant="page"
        title={<T en="Apply to partner" vi="Đăng ký hợp tác" />}
        subtitle={<T en="Tell us a little about your inventory and how you work. If it’s a fit, we’ll set you up in Partner Studio." vi="Cho chúng tôi biết đôi chút về những căn bạn đang quản lý và cách bạn làm việc. Nếu phù hợp, chúng tôi sẽ mở tài khoản Partner Studio cho bạn." />}
      />

      <Section bg="bg-foam">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal">
              <T en="What we’re looking for" vi="Chúng tôi tìm kiếm điều gì" />
            </h2>
            <ul className="mt-8 space-y-5 text-base leading-relaxed text-muted">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
                <span><T en="Apartments in Da Nang that are actually available." vi="Căn hộ ở Đà Nẵng thực sự còn trống." /></span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
                <span><T en="Clear pricing and honest photos." vi="Giá rõ ràng và ảnh trung thực." /></span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
                <span><T en="Agents, owners, and managers who want thoughtful introductions — not volume spam." vi="Môi giới, chủ nhà và đơn vị quản lý muốn được giới thiệu khách chu đáo — không phải gửi hàng loạt." /></span>
              </li>
            </ul>

            <p className="mt-12 border-t border-line pt-6 text-sm text-muted">
              <T en="Already a partner?" vi="Đã là đối tác?" />{" "}
              <TrackedLink
                href={
                  process.env.NEXT_PUBLIC_PARTNER_URL?.replace(/\/$/, "") ||
                  "http://localhost:3002"
                }
                event="partner_studio_clicked"
                eventProps={{ source: "partner_apply_page" }}
                className="font-medium text-ocean transition hover:text-ocean-deep"
              >
                <T en="Open Partner Studio →" vi="Mở Partner Studio →" />
              </TrackedLink>
            </p>

            <p className="mt-4 text-sm">
              <Link href="/partners" className="font-medium text-ocean transition hover:text-ocean-deep">
                <T en="← Back to partners" vi="← Về trang đối tác" />
              </Link>
            </p>
          </div>

          <div className="rounded-soft border border-line bg-white p-8 sm:p-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal">
              <T en="Application" vi="Đơn đăng ký" />
            </h2>
            <p className="mt-3 text-muted"><T en="Takes about two minutes. We’ll reply if it’s a fit." vi="Chỉ mất khoảng hai phút. Nếu phù hợp, chúng tôi sẽ trả lời." /></p>
            <div className="mt-8">
              <PartnerApplyForm areas={areaOptions} />
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
