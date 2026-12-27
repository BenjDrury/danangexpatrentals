import { areaVi } from "@/lib/area-vi";
import type { Metadata } from "next";
import Link from "@/components/Link";
import Image from "next/image";
import { Section, SectionHero } from "../components/sections";
import { TrackedLink } from "../components/TrackedLink";
import { getAreas } from "@/lib/data";
import { areaDisplayName, areaPath, formatAliases } from "@/lib/area-utils";
import { buildPageMetadata } from "@/lib/seo";
import { T } from "@/components/T";
import { getGuideFacts } from "@/lib/guide-facts";
import { GuideFactsTable } from "@/app/moving-guide/GuideFactsTable";

export const metadata: Metadata = buildPageMetadata({
  title: "Da Nang neighbourhoods: areas and rents compared",
  description:
    "Where to live in Da Nang and Hoi An: today’s typical rents by area, the walk to the beach, and a guide to An Thuong, My An, Son Tra, Hai Chau and Hoa Hai.",
  path: "/areas",
});

export const revalidate = 60;

export default async function AreasPage() {
  const [areas, facts] = await Promise.all([getAreas(), getGuideFacts("neighbourhoods")]);

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero
        variant="page"
        title={<T en="Neighbourhoods" vi="Các khu vực ở Đà Nẵng" />}
        subtitle={<T en="A simple guide to the main areas expats live in — vibe, lifestyle fit, and who each place suits." vi="Hướng dẫn ngắn gọn về những khu người nước ngoài hay sống — không khí, lối sống và kiểu người hợp với từng nơi." />}
      />

      <Section bg="bg-white" className="!py-10 sm:!py-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            <T en="Start with the area that matches how you want to live, then browse apartments or get matched. For budgets and day-to-day costs, see our" vi="Hãy chọn khu hợp với cách bạn muốn sống, rồi xem căn hộ hoặc nhận gợi ý từ chúng tôi. Về ngân sách và chi phí sinh hoạt, xem" />{" "}
            <TrackedLink
              href="/moving-guide/cost-of-living"
              event="footer_link_clicked"
              eventProps={{ label: "Cost of living", source: "areas_intro" }}
              className="font-semibold text-ocean transition hover:text-ocean-deep"
            >
              <T en="cost of living guide" vi="hướng dẫn chi phí sinh hoạt" />
            </TrackedLink>
            .
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          {facts?.text.length ? (
            <p className="text-base leading-relaxed text-charcoal/85">
              {facts.text.map((t, i) => (
                <span key={t.en}>{i > 0 && " "}<T {...t} /></span>
              ))}
            </p>
          ) : null}
          {facts && <GuideFactsTable facts={facts} />}
          <p className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            <Link href="/moving-guide/neighbourhoods" className="text-ocean transition hover:text-ocean-deep">
              <T en="Best areas to live in Da Nang, compared →" vi="So sánh các khu nên ở tại Đà Nẵng →" />
            </Link>
            <Link href="/moving-guide/neighbourhoods#an-thuong-vs-son-tra" className="text-ocean transition hover:text-ocean-deep">
              <T en="An Thuong vs Son Tra →" vi="An Thượng hay Sơn Trà? →" />
            </Link>
            <Link href="/moving-guide/new-ward-names" className="text-ocean transition hover:text-ocean-deep">
              <T en="Old and new ward names →" vi="Tên phường cũ và mới →" />
            </Link>
          </p>
        </div>
      </Section>

      <Section bg="bg-foam">
        {areas.length > 0 ? (
          <div className="space-y-20">
            {areas.map((area, index) => {
              const imageUrl = area.images?.[0];
              const imageLeft = index % 2 === 1;
              const href = areaPath(area);
              const label = areaDisplayName(area);
              return (
                <article
                  key={area.id}
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                >
                  <Link
                    href={href}
                    className={`relative block aspect-[5/4] overflow-hidden rounded-2xl bg-sand ${
                      imageLeft ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={`${label}, Da Nang`}
                        fill
                        className="object-cover transition duration-700 ease-soft hover:scale-[1.03]"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-sand-deep" aria-hidden />
                    )}
                  </Link>

                  <div className={imageLeft ? "lg:order-2" : "lg:order-1"}>
                    {area.vibe?.trim() && (
                      <p className="text-sm font-medium tracking-wide text-ocean">
                        <T en={area.vibe.trim()} vi={areaVi(area).vibe ?? area.vibe.trim()} />
                      </p>
                    )}
                    <Link
                      href={href}
                      className="mt-2 block font-display text-3xl font-semibold tracking-tight text-charcoal transition hover:text-ocean"
                    >
                      <T en={label} vi={areaVi(area).name ?? label} />
                    </Link>
                    {formatAliases(area.aliases) && (
                      <p className="mt-2 text-sm text-muted">
                        <T en={formatAliases(area.aliases)} vi={areaVi(area).aliases ?? formatAliases(area.aliases)} />
                      </p>
                    )}
                    {area.who?.trim() && (
                      <p className="mt-5 text-lg leading-relaxed text-muted">
                        <T en="Best for" vi="Phù hợp nhất với" /> <T en={area.who.trim()} vi={areaVi(area).who ?? area.who.trim()} />.
                      </p>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3">
                      <TrackedLink
                        href={href}
                        event="area_guide_clicked"
                        eventProps={{ area_id: area.id, area_name: label, source: "areas_index" }}
                        className="inline-flex rounded-quieter bg-ocean px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ocean-deep"
                      >
                        <T en="Read the guide" vi="Đọc hướng dẫn khu này" />
                      </TrackedLink>
                      <TrackedLink
                        href={`${href}#listings`}
                        event="area_find_home_clicked"
                        eventProps={{ area_id: area.id, area_name: label }}
                        className="inline-flex rounded-quieter border border-line px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-sand"
                      >
                        <T en="Find a home here" vi="Tìm nhà ở khu này" />
                      </TrackedLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white px-6 py-12 text-center">
            <p className="text-base leading-relaxed text-muted">
              <T en="Neighbourhood guides are being prepared. Browse apartments, or tell us what you’re looking for and we’ll help you shortlist areas." vi="Hướng dẫn các khu vực đang được chuẩn bị. Bạn có thể xem căn hộ, hoặc cho chúng tôi biết bạn cần gì để cùng chọn khu phù hợp." />
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <TrackedLink
                href="/apartments"
                event="browse_apartments_clicked"
                eventProps={{ source: "areas_empty" }}
                className="inline-flex rounded-quieter bg-ocean px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ocean-deep"
              >
                <T en="Browse apartments" vi="Xem căn hộ" />
              </TrackedLink>
              <TrackedLink
                href="/contact"
                event="contact_cta_clicked"
                eventProps={{ source: "areas_empty" }}
                className="inline-flex rounded-quieter border border-line px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-sand"
              >
                <T en="Get matched" vi="Nhận gợi ý căn hộ" />
              </TrackedLink>
            </div>
          </div>
        )}
      </Section>

      <Section bg="bg-white">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-semibold text-charcoal">
            <T en="Ready to look at homes?" vi="Sẵn sàng xem nhà chưa?" />
          </h2>
          <p className="mt-3 text-muted">
            <T en="Browse apartments, or tell us your budget and we’ll shortlist options." vi="Xem các căn hộ, hoặc cho chúng tôi biết ngân sách để chúng tôi chọn lọc giúp bạn." />
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <TrackedLink
              href="/apartments"
              event="browse_apartments_clicked"
              eventProps={{ source: "areas_footer" }}
              className="inline-flex rounded-quieter bg-ocean px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ocean-deep"
            >
              <T en="Browse apartments" vi="Xem căn hộ" />
            </TrackedLink>
            <TrackedLink
              href="/contact"
              event="contact_cta_clicked"
              eventProps={{ source: "areas_footer" }}
              className="inline-flex rounded-quieter border border-line px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-sand"
            >
              <T en="Get matched" vi="Nhận gợi ý căn hộ" />
            </TrackedLink>
          </div>
        </div>
      </Section>
    </div>
  );
}
