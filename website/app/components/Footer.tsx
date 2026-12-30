"use client";

import Link from "@/components/Link";
import { capture } from "@/lib/analytics";
import { TrackedLink } from "./TrackedLink";
import { T } from "@/components/T";
import { useLang } from "@/components/useLang";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const linkClass = "text-muted transition hover:text-charcoal";

/** Owner-section link: each language points at its own page (Vietnamese and English are separate URLs). */
function OwnerLink({ label, enHref, viHref, en, vi }: { label: string; enHref: string; viHref: string; en: string; vi: string }) {
  const isVi = useLang() === "vi";
  return (
    <TrackedLink
      href={isVi ? viHref : enHref}
      event="footer_link_clicked"
      eventProps={{ label, lang: isVi ? "vi" : "en" }}
      className={linkClass}
    >
      <T en={en} vi={vi} />
    </TrackedLink>
  );
}

export function Footer({ whatsappUrl }: { whatsappUrl: string | null }) {
  const currentYear = new Date().getFullYear();
  const isVi = useLang() === "vi";

  return (
    <footer className="border-t border-line bg-sand/40">
      <div className="content-band py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-xl font-semibold tracking-tight text-charcoal">
              Da Nang Expat Rentals
            </p>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-muted">
              <T
                en="Helping expats and remote workers find a place to stay in Da Nang — apartments for rent, honest area guides, and friendly support."
                vi="Giúp người nước ngoài và người làm việc từ xa tìm chỗ ở tại Đà Nẵng — căn hộ cho thuê, hướng dẫn khu vực trung thực và hỗ trợ thân thiện."
              />
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-charcoal">
              <T en="Explore" vi="Khám phá" />
            </h3>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              <li>
                <TrackedLink
                  href="/apartments"
                  event="footer_link_clicked"
                  eventProps={{ label: "Apartments" }}
                  className={linkClass}
                >
                  <T en="Apartments" vi="Căn hộ" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/apartments?type=house"
                  event="footer_link_clicked"
                  eventProps={{ label: "Houses" }}
                  className={linkClass}
                >
                  <T en="Houses" vi="Nhà nguyên căn" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/apartments?max_lease_months=3"
                  event="footer_link_clicked"
                  eventProps={{ label: "Short-term rentals" }}
                  className={linkClass}
                >
                  <T en="Short-term rentals" vi="Thuê ngắn hạn" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/areas"
                  event="footer_link_clicked"
                  eventProps={{ label: "Neighbourhoods" }}
                  className={linkClass}
                >
                  <T en="Neighbourhoods" vi="Khu vực" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/moving-guide"
                  event="footer_link_clicked"
                  eventProps={{ label: "Living in Da Nang" }}
                  className={linkClass}
                >
                  <T en="Living in Da Nang" vi="Sống ở Đà Nẵng" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/contact"
                  event="contact_cta_clicked"
                  eventProps={{ source: "footer_get_matched" }}
                  className={linkClass}
                >
                  <T en="Get matched" vi="Nhận gợi ý căn hộ" />
                </TrackedLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-charcoal">
              <T en="Resources" vi="Thông tin hữu ích" />
            </h3>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              <li>
                <TrackedLink
                  href="/how-it-works"
                  event="footer_link_clicked"
                  eventProps={{ label: "How it works" }}
                  className={linkClass}
                >
                  <T en="How it works" vi="Cách hoạt động" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/why-us"
                  event="footer_link_clicked"
                  eventProps={{ label: "Why trust us" }}
                  className={linkClass}
                >
                  <T en="Why use us" vi="Vì sao chọn chúng tôi" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/avoid-scams"
                  event="footer_link_clicked"
                  eventProps={{ label: "Avoid scams" }}
                  className={linkClass}
                >
                  <T en="Avoid scams" vi="Tránh lừa đảo" />
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href="/faq"
                  event="footer_link_clicked"
                  eventProps={{ label: "FAQ" }}
                  className={linkClass}
                >
                  <T en="FAQ" vi="Câu hỏi thường gặp" />
                </TrackedLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-charcoal">
              <T en="Contact" vi="Liên hệ" />
            </h3>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              <li>
                <TrackedLink
                  href="/contact"
                  event="contact_cta_clicked"
                  eventProps={{ source: "footer_concierge" }}
                  className={linkClass}
                >
                  <T en="Concierge form" vi="Biểu mẫu tư vấn" />
                </TrackedLink>
              </li>
              {whatsappUrl && (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      capture("whatsapp_cta_clicked", { source: "footer" })
                    }
                    className="inline-flex items-center gap-2 text-muted transition hover:text-charcoal"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    WhatsApp
                  </a>
                </li>
              )}
              <li>
                <TrackedLink
                  href="/partners"
                  event="partners_cta_clicked"
                  eventProps={{ source: "footer" }}
                  className={linkClass}
                >
                  <T en="For realtors & owners" vi="Dành cho môi giới & chủ nhà" />
                </TrackedLink>
              </li>
              <li>
                <OwnerLink label="Rent out your place" enHref="/landlords" viHref="/chu-nha" en="Rent out your place" vi="Cho thuê nhà của bạn" />
              </li>
              <li>
                <OwnerLink label="Renters looking now" enHref="/landlords/renter-requests" viHref="/chu-nha/khach-tim-nha" en="Renters looking now" vi="Khách đang tìm nhà" />
              </li>
              <li>
                <OwnerLink label="Rent price calculator" enHref="/landlords/rent-price-calculator" viHref="/chu-nha/dinh-gia-cho-thue" en="Rent price calculator" vi="Định giá cho thuê" />
              </li>
              <li>
                <OwnerLink label="Landlord guides" enHref="/landlords/guides" viHref="/chu-nha/huong-dan" en="Landlord guides" vi="Cẩm nang chủ nhà" />
              </li>
                {/* Crawlable route to the Vietnamese owner hub from the English HTML. */}
                {!isVi && (
                  <li>
                    <Link href="/chu-nha" hrefLang="vi" lang="vi" className={linkClass}>
                      Dành cho chủ nhà (tiếng Việt)
                    </Link>
                  </li>
                )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">
            © {currentYear} Da Nang Expat Rentals
          </p>
          <div className="flex flex-wrap gap-6 text-sm">
            <Link href="/terms" className={linkClass}>
              <T en="Terms & Conditions" vi="Điều khoản & Điều kiện" />
            </Link>
            <Link href="/privacy" className={linkClass}>
              <T en="Imprint & Privacy" vi="Thông tin pháp lý & Quyền riêng tư" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
