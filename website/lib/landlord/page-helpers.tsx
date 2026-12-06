import { absoluteUrl, breadcrumbJsonLd, faqPageJsonLd, getSiteUrl } from "@/lib/seo";
import { BASE, OWNER_FAQS, UI, type Locale } from "./content";
import { JsonLd } from "./JsonLd";
import { landlordMetadata } from "./seo";

const HUB_META = {
  vi: {
    title: "Cho thuê căn hộ, nhà ở Đà Nẵng cho người nước ngoài – dành cho chủ nhà",
    description:
      "Chủ nhà ở Đà Nẵng muốn cho thuê hoặc bán? Định giá miễn phí, hướng dẫn chuẩn bị tin đăng, hợp đồng, tạm trú, thuế và kết nối khách nước ngoài.",
  },
  en: {
    title: "Rent out your Da Nang apartment or house to foreigners – for landlords",
    description:
      "Own a home in Da Nang? Free rent price calculator, guides on listing, leases, registration and tax, and introductions to foreign renters.",
  },
};

export function hubMetadata(locale: Locale) {
  return landlordMetadata({ locale, ...HUB_META[locale], vi: BASE.vi, en: BASE.en });
}

export function landlordJsonLd(locale: Locale) {
  const t = UI[locale];
  return (
    <JsonLd
      data={[
        {
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${getSiteUrl()}${BASE[locale]}#service`,
          name: HUB_META[locale].title,
          serviceType: "Rental listing and tenant introduction for property owners",
          description: HUB_META[locale].description,
          inLanguage: locale,
          provider: { "@id": `${getSiteUrl()}/#organization` },
          areaServed: { "@type": "City", name: "Da Nang", addressCountry: "VN" },
          audience: { "@type": "Audience", audienceType: locale === "vi" ? "Chủ nhà, chủ căn hộ" : "Property owners" },
          url: absoluteUrl(BASE[locale]),
        },
        faqPageJsonLd(OWNER_FAQS[locale]),
        breadcrumbJsonLd([
          { name: t.breadcrumbHome, path: "/" },
          { name: t.hubCrumb, path: BASE[locale] },
        ]),
      ]}
    />
  );
}
