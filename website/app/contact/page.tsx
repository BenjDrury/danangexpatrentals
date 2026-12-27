import type { Metadata } from "next";
import { listingPriceLabel } from "types";
import { ConciergeForm } from "../components/ConciergeForm";
import { TrackedLink } from "../components/TrackedLink";
import { Section, SectionHero } from "../components/sections";
import { WHATSAPP_URL } from "../lib/contact-links";
import { areaDisplayName } from "@/lib/area-utils";
import { getApartmentById, getAreaById } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import { T } from "@/components/T";

export const metadata: Metadata = buildPageMetadata({
  title: "Get matched",
  description:
    "Tell us your budget, area and dates. We email you homes in Da Nang to start with and ask the agents about the ones you like. Free for renters.",
  path: "/contact",
});

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function ContactPage({ searchParams }: Props) {
  const params = await searchParams;
  const preferredArea =
    typeof params.preferred_area === "string" ? params.preferred_area : "";
  const areaId = typeof params.areaId === "string" ? params.areaId : undefined;
  const apartmentId =
    typeof params.apartmentId === "string" ? params.apartmentId : undefined;

  const apartment = apartmentId ? await getApartmentById(apartmentId) : null;
  const listingArea = apartment
    ? await getAreaById(apartment.area_id)
    : areaId
      ? await getAreaById(areaId)
      : null;
  const listingAreaName = listingArea
    ? areaDisplayName(listingArea)
    : preferredArea || undefined;

  const isListingRequest = Boolean(apartment);
  const heroTitle = isListingRequest ? (
    <T en="Request this apartment" vi="Yêu cầu căn hộ này" />
  ) : (
    <T en="Tell us what you need" vi="Cho chúng tôi biết bạn cần gì" />
  );
  const heroSubtitle = isListingRequest ? (
    <T
      en="We ask the agent if this home is still free and write back to you. Free for renters."
      vi="Chúng tôi hỏi môi giới xem căn này còn trống không và trả lời bạn. Miễn phí cho người thuê."
    />
  ) : (
    <T
      en="Tell us your budget, area and dates. We email you homes to start with and ask the agents about the ones you like. Free for renters."
      vi="Cho chúng tôi biết ngân sách, khu vực và thời gian. Chúng tôi gửi email vài căn để xem trước và hỏi môi giới về những căn bạn thích. Miễn phí cho người thuê."
    />
  );

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero variant="page" title={heroTitle} subtitle={heroSubtitle} />

      <Section bg="bg-foam">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal">
              <T en="How to reach us" vi="Cách liên hệ với chúng tôi" />
            </h2>
            <ul className="mt-8 space-y-8">
              <li>
                <h3 className="font-display text-lg font-semibold text-charcoal">
                  {isListingRequest ? (
                    <T en="This request" vi="Yêu cầu này" />
                  ) : (
                    <T en="Request form" vi="Biểu mẫu yêu cầu" />
                  )}
                </h3>
                <p className="mt-2 text-muted leading-relaxed">
                  {isListingRequest ? (
                    <T
                      en="You’re asking about a specific listing. We’ll confirm availability and next steps."
                      vi="Bạn đang hỏi về một căn cụ thể. Chúng tôi sẽ xác nhận tình trạng còn trống và các bước tiếp theo."
                    />
                  ) : (
                    <T
                      en="Best when you want to share budget, dates, and neighbourhood preferences in one place."
                      vi="Phù hợp khi bạn muốn chia sẻ ngân sách, thời gian và khu vực mong muốn cùng một chỗ."
                    />
                  )}
                </p>
              </li>
              {WHATSAPP_URL && (
                <li>
                  <h3 className="font-display text-lg font-semibold text-charcoal">WhatsApp</h3>
                  <p className="mt-2 text-muted leading-relaxed">
                    <T
                      en="Fastest if you’re already in Da Nang or working to a tight timeline."
                      vi="Nhanh nhất nếu bạn đang ở Đà Nẵng hoặc cần gấp."
                    />
                  </p>
                  <TrackedLink
                    href={WHATSAPP_URL}
                    event="whatsapp_cta_clicked"
                    eventProps={{ source: "contact_page" }}
                    className="mt-4 inline-flex rounded-quieter border border-line px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-sand"
                  >
                    <T en="Message on WhatsApp" vi="Nhắn tin qua WhatsApp" />
                  </TrackedLink>
                </li>
              )}
              <li>
                <h3 className="font-display text-lg font-semibold text-charcoal">
                  <T en="After you write" vi="Sau khi bạn gửi" />
                </h3>
                <p className="mt-2 text-muted leading-relaxed">
                  {isListingRequest ? (
                    <T
                      en="If you leave your email, you get one straight away. After that a person writes to you, and can suggest other homes if this one is taken."
                      vi="Nếu để lại email, bạn nhận email ngay. Sau đó sẽ có người trả lời bạn, và có thể gợi ý căn khác nếu căn này đã có người thuê."
                    />
                  ) : (
                    <T
                      en="If you leave your email, you get one straight away. After that a person writes to you."
                      vi="Nếu để lại email, bạn nhận email ngay. Sau đó sẽ có người trả lời bạn."
                    />
                  )}
                </p>
              </li>
            </ul>

            <p className="mt-12 border-t border-line pt-6 text-sm text-muted">
              <T en="Agent or property owner?" vi="Môi giới hoặc chủ nhà?" />{" "}
              <TrackedLink
                href="/partners/apply"
                event="partner_apply_cta_clicked"
                eventProps={{ source: "contact_page" }}
                className="font-medium text-ocean transition hover:text-ocean-deep"
              >
                <T en="Apply to partner" vi="Đăng ký hợp tác" /> →
              </TrackedLink>
            </p>
          </div>

          <div className="rounded-soft border border-line bg-white p-8 sm:p-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal">
              {isListingRequest ? (
                <T en="Request (digital) viewing" vi="Yêu cầu xem nhà (trực tiếp hoặc online)" />
              ) : (
                <T en="Get matched" vi="Nhận gợi ý căn hộ" />
              )}
            </h2>
            <p className="mt-3 text-muted">
              <T en="Free. No spam. No obligation." vi="Miễn phí. Không spam. Không ràng buộc." />
            </p>
            <div className="mt-8">
              <ConciergeForm
                initialPreferredArea={listingAreaName || preferredArea}
                initialAreaId={apartment?.area_id ?? areaId}
                initialApartmentId={apartment?.id ?? apartmentId}
                listingTitle={apartment?.title}
                listingPriceLabel={apartment ? listingPriceLabel(apartment) : undefined}
              />
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
