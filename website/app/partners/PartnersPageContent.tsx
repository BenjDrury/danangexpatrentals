"use client";

import Link from "next/link";
import { PARTNERS_APPLY_HREF, PARTNERS_WHATSAPP_URL } from "@/app/lib/contact-links";
import { CtaButton } from "@/app/components/CtaButton";
import { Section, SectionHero } from "@/app/components/sections";
import { capture } from "@/lib/analytics";
import { useLang } from "@/components/useLang";

type Locale = "en" | "vi";

const copy = {
  en: {
    title: "For realtors & owners",
    subtitle:
      "We match international renters with places that are actually available — and we’re always open to working with serious local partners.",
    intro:
      "If you manage apartments in Da Nang and want introductions to expats and remote workers who are ready to rent — short stays or longer leases — we’d like to hear from you.",
    bullets: [
      "We bring renters who already know their budget and timing.",
      "We prefer clear pricing, honest photos, and English-friendly communication.",
      "No hard sell — just a short conversation about whether it’s a fit.",
    ],
    apply: "Apply to partner",
    whatsapp: "Message on WhatsApp",
    studioLogin: "Partner Studio login",
    rentInstead: "Looking to rent instead?",
    footerWithWhatsApp:
      "Already a partner? Open Partner Studio to manage listings, contacts, and share living guides with clients. New here? Apply via the form, or start on WhatsApp with a quick note about your inventory — we’ll take it from there.",
    footerWithoutWhatsApp:
      "Already a partner? Open Partner Studio to manage listings, contacts, and share living guides with clients. New here? Apply via the form above and we’ll be in touch.",
    back: "← Back to the site",
    lang: "Language",
    landlordHub: "Owner? Price calculator, guides and how it works",
    landlordHref: "/landlords",
    resTitle: "Free tools & guides for owners",
    res: [
      { href: "/landlords/rent-price-calculator", title: "Rent price calculator", body: "What your place should rent for, compared with live listings." },
      { href: "/landlords/rent-prices", title: "Rent prices by area", body: "Current rent levels across Da Nang and Hoi An." },
      { href: "/landlords/guides", title: "Landlord guides", body: "Pricing, preparing your place, leases, tenant registration and tax." },
      { href: "/landlords", title: "How it works for owners", body: "The steps, what we need from you, and common questions." },
    ],
  },
  vi: {
    title: "Dành cho môi giới & chủ nhà",
    subtitle:
      "Chúng tôi kết nối người thuê quốc tế với chỗ thực sự còn trống — và luôn sẵn sàng hợp tác với đối tác địa phương nghiêm túc.",
    intro:
      "Nếu bạn quản lý căn hộ ở Đà Nẵng và muốn được giới thiệu với expat, remote worker đang sẵn sàng thuê — ngắn hạn hoặc dài hạn — chúng tôi muốn nghe từ bạn.",
    bullets: [
      "Chúng tôi mang đến người thuê đã biết ngân sách và thời điểm.",
      "Chúng tôi thích giá rõ ràng, ảnh trung thực và giao tiếp thân thiện tiếng Anh.",
      "Không ép bán — chỉ một cuộc trò chuyện ngắn xem có phù hợp không.",
    ],
    apply: "Đăng ký làm đối tác",
    whatsapp: "Nhắn WhatsApp",
    studioLogin: "Đăng nhập Partner Studio",
    rentInstead: "Bạn đang tìm thuê?",
    footerWithWhatsApp:
      "Đã là đối tác? Mở Partner Studio để quản lý tin đăng, liên hệ và chia sẻ hướng dẫn sống với khách. Mới đến? Điền form đăng ký, hoặc bắt đầu trên WhatsApp với vài dòng về tồn kho — chúng tôi sẽ tiếp tục.",
    footerWithoutWhatsApp:
      "Đã là đối tác? Mở Partner Studio để quản lý tin đăng, liên hệ và chia sẻ hướng dẫn sống với khách. Mới đến? Điền form đăng ký ở trên — chúng tôi sẽ liên hệ.",
    back: "← Về trang chính",
    lang: "Ngôn ngữ",
    landlordHub: "Chủ nhà? Định giá cho thuê, hướng dẫn và cách hợp tác",
    landlordHref: "/chu-nha",
    resTitle: "Công cụ & cẩm nang miễn phí cho chủ nhà",
    res: [
      { href: "/chu-nha/dinh-gia-cho-thue", title: "Nhà tôi nên cho thuê bao nhiêu?", body: "Xem giá thuê hợp lý, so với các căn đang đăng thật." },
      { href: "/chu-nha/gia-thue", title: "Giá thuê từng khu vực", body: "Mặt bằng giá thuê ở Đà Nẵng và Hội An hiện nay." },
      { href: "/chu-nha/huong-dan", title: "Cẩm nang cho chủ nhà", body: "Định giá, chuẩn bị nhà, hợp đồng, khai báo tạm trú và thuế." },
      { href: "/chu-nha", title: "Hợp tác với chúng tôi thế nào", body: "Các bước, thông tin cần chuẩn bị và câu hỏi thường gặp." },
    ],
  },
} as const;

function partnerStudioUrl() {
  return process.env.NEXT_PUBLIC_PARTNER_URL?.replace(/\/$/, "") || "http://localhost:3002";
}

export function PartnersPageContent() {
  // Follows the header language toggle (cookie + html[lang]).
  const locale: Locale = useLang();

  const t = copy[locale];

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero variant="page" title={t.title} subtitle={t.subtitle} />

      <Section bg="bg-foam">
        <div className="mx-auto max-w-2xl">
          <p className="text-lg leading-relaxed text-muted">{t.intro}</p>

          <ul className="mt-10 space-y-5 text-base leading-relaxed text-muted">
            {t.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap gap-3">
            <CtaButton
              href={PARTNERS_APPLY_HREF}
              variant="primary"
              event="partner_apply_cta_clicked"
              eventProps={{ source: "partners_page" }}
            >
              {t.apply}
            </CtaButton>
            {PARTNERS_WHATSAPP_URL && (
              <CtaButton
                href={PARTNERS_WHATSAPP_URL}
                variant="secondary"
                event="partners_whatsapp_clicked"
              >
                {t.whatsapp}
              </CtaButton>
            )}
            <CtaButton
              href={partnerStudioUrl()}
              variant="secondary"
              event="partner_studio_clicked"
            >
              {t.studioLogin}
            </CtaButton>
            <CtaButton href="/contact" variant="secondary" event="contact_cta_clicked" eventProps={{ source: "partners_page" }}>
              {t.rentInstead}
            </CtaButton>
          </div>

          <p className="mt-8 text-sm text-muted">
            {PARTNERS_WHATSAPP_URL ? t.footerWithWhatsApp : t.footerWithoutWhatsApp}
          </p>

          <h2 className="mt-14 font-display text-2xl font-semibold text-charcoal">{t.resTitle}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {t.res.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  onClick={() => capture("partners_resource_clicked", { href: r.href, locale })}
                  className="block h-full rounded-soft border border-line bg-white p-5 transition hover:border-ocean/50"
                >
                  <span className="font-semibold text-charcoal">{r.title}</span>
                  <span className="mt-1.5 block text-sm text-muted">{r.body}</span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm">
            <Link href={t.landlordHref} className="font-medium text-ocean transition hover:text-ocean-deep">
              {t.landlordHub} →
            </Link>
          </p>

          <p className="mt-10 text-sm">
            <Link href="/" className="font-medium text-ocean transition hover:text-ocean-deep">
              {t.back}
            </Link>
          </p>
        </div>
      </Section>
    </div>
  );
}
