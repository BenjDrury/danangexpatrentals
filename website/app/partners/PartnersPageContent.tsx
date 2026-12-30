"use client";

import Link from "@/components/Link";
import { PARTNERS_APPLY_HREF, PARTNERS_WHATSAPP_URL } from "@/app/lib/contact-links";
import { CtaButton } from "@/app/components/CtaButton";
import { Section, SectionHero } from "@/app/components/sections";
import { capture } from "@/lib/analytics";
import { useLang } from "@/components/useLang";
import { GUIDES, PATHS, guidePath } from "@/lib/landlord/content";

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
    startHere: "Start here: free tools & guides for owners",
    startSub: "Work out what your place should rent for, and learn how renting to foreigners works in Da Nang — before you commit to anything.",
    calcCard: "Rent price calculator",
    calcBody: "Pick your area, bedrooms and size to see a fair monthly rent, compared with live listings and similar homes.",
    calcCta: "Try the calculator",
    guidesCard: "Landlord guides",
    allGuides: "See all guides",
    pricesCard: "Rent prices by area",
    resTitle: "Free tools & guides for owners",
    res: [
      { href: "/landlords/renter-requests", title: "Renters looking now", body: "Open requests: area, move-in month, length of stay and price range." },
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
    startHere: "Bắt đầu từ đây: công cụ & cẩm nang miễn phí cho chủ nhà",
    startSub: "Xem nhà bạn nên cho thuê bao nhiêu và tìm hiểu cách cho người nước ngoài thuê ở Đà Nẵng — trước khi bạn quyết định bất cứ điều gì.",
    calcCard: "Nhà tôi nên cho thuê bao nhiêu?",
    calcBody: "Chọn khu vực, số phòng ngủ, diện tích để xem giá thuê hợp lý, so với các căn đang đăng thật và những căn tương tự.",
    calcCta: "Dùng thử công cụ",
    guidesCard: "Cẩm nang cho chủ nhà",
    allGuides: "Xem tất cả cẩm nang",
    pricesCard: "Giá thuê từng khu vực",
    resTitle: "Công cụ & cẩm nang miễn phí cho chủ nhà",
    res: [
      { href: "/chu-nha/khach-tim-nha", title: "Khách đang tìm nhà", body: "Yêu cầu đang mở: khu vực, tháng dọn vào, thời gian ở và mức giá." },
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
  const locale: Locale = useLang() === "vi" ? "vi" : "en";

  const t = copy[locale];

  return (
    <div className="min-h-screen bg-foam">
      <SectionHero variant="page" title={t.title} subtitle={t.subtitle} />

      <Section bg="bg-white" className="!pt-10 sm:!pt-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">{t.startHere}</h2>
          <p className="mt-3 max-w-3xl text-muted">{t.startSub}</p>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col justify-between rounded-soft border border-ocean/30 bg-palm-soft/60 p-6 sm:p-8">
              <div>
                <h3 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">{t.calcCard}</h3>
                <p className="mt-3 text-charcoal/80">{t.calcBody}</p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <CtaButton href={PATHS[locale].calc} variant="primary" event="landlord_calc_cta_clicked" eventProps={{ locale, source: "partners_page" }}>
                  {t.calcCta}
                </CtaButton>
                <Link href={PATHS[locale].prices} className="text-sm font-medium text-ocean hover:text-ocean-deep">
                  {t.pricesCard} →
                </Link>
              </div>
            </div>

            <div className="rounded-soft border border-line bg-foam p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">{t.guidesCard}</h3>
              <ul className="mt-4 space-y-2.5">
                {GUIDES.map((g) => (
                  <li key={g.id}>
                    <Link
                      href={guidePath(g, locale)}
                      onClick={() => capture("partners_resource_clicked", { href: guidePath(g, locale), locale })}
                      className="flex gap-2.5 text-sm font-medium leading-snug text-charcoal transition hover:text-ocean"
                    >
                      <span className="mt-0.5 text-ocean" aria-hidden>→</span>
                      <span>{g[locale].title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={PATHS[locale].guides} className="mt-5 inline-block text-sm font-semibold text-ocean hover:text-ocean-deep">
                {t.allGuides} →
              </Link>
            </div>
          </div>
        </div>
      </Section>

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
