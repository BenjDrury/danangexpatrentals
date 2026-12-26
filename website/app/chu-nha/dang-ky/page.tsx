import Link from "@/components/Link";
import { PartnerApplyForm } from "@/app/partners/apply/PartnerApplyForm";
import { Section, SectionHero } from "@/app/components/sections";
import { getAreas } from "@/lib/data";
import { areaDisplayName } from "@/lib/area-utils";
import { landlordMetadata } from "@/lib/landlord/seo";
import { JsonLd } from "@/lib/landlord/JsonLd";
import { absoluteUrl, breadcrumbJsonLd, getSiteUrl } from "@/lib/seo";

export const revalidate = 300;
export const metadata = landlordMetadata({
  locale: "vi",
  title: "Đăng ký cho thuê căn hộ, nhà ở Đà Nẵng cho người nước ngoài",
  description:
    "Chủ nhà, môi giới ở Đà Nẵng: đăng ký hợp tác để được giới thiệu khách nước ngoài đang tìm nhà. Mất khoảng hai phút.",
  vi: "/chu-nha/dang-ky",
  en: "/partners/apply",
});

export default async function Page() {
  const areas = (await getAreas())
    .map((a) => ({ id: a.id, name: areaDisplayName(a) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div lang="vi" className="min-h-screen bg-foam">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Đăng ký cho thuê căn hộ, nhà ở Đà Nẵng cho người nước ngoài",
            inLanguage: "vi",
            provider: { "@id": `${getSiteUrl()}/#organization` },
            areaServed: { "@type": "City", name: "Da Nang", addressCountry: "VN" },
            potentialAction: { "@type": "ApplyAction", name: "Đăng ký cho thuê cùng chúng tôi", target: absoluteUrl("/chu-nha/dang-ky") },
          },
          breadcrumbJsonLd([
            { name: "Trang chủ", path: "/" },
            { name: "Dành cho chủ nhà", path: "/chu-nha" },
            { name: "Đăng ký", path: "/chu-nha/dang-ky" },
          ]),
        ]}
      />
      <SectionHero
        variant="page"
        title="Đăng ký cho thuê cùng chúng tôi"
        subtitle="Cho chúng tôi biết về căn nhà của bạn. Nếu phù hợp, chúng tôi sẽ hướng dẫn đăng tin và giới thiệu khách nước ngoài."
      />
      <Section bg="bg-foam" className="!pt-0">
        <div className="mx-auto max-w-xl rounded-soft border border-line bg-white p-8 sm:p-10">
          <p className="mb-6 text-muted">Mất khoảng hai phút. Chúng tôi trả lời nếu phù hợp.</p>
          <PartnerApplyForm areas={areas} locale="vi" />
        </div>
        <p className="mx-auto mt-8 max-w-xl text-sm">
          <Link href="/chu-nha" className="font-medium text-ocean hover:text-ocean-deep">
            ← Dành cho chủ nhà
          </Link>
        </p>
      </Section>
    </div>
  );
}
