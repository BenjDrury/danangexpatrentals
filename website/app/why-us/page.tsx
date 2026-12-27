import type { Metadata } from "next";
import { Section, SectionHero } from "../components/sections";
import { CtaButton } from "../components/CtaButton";
import { WhoDoesWhat } from "../components/WhoDoesWhat";
import { T } from "@/components/T";
import { searchPublicApartments } from "@/lib/data";
import { SERVICE_DESCRIPTION, buildPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: "Who we are and what we do",
  description:
    "A free website for foreigners renting in Da Nang and Hoi An, run by Benji. We ask the agent if a home is still free and put you in touch.",
  path: "/why-us",
});

const POINTS = [
  {
    en: { t: "We ask before you go", b: "When you ask about a home, we ask the agent if it is still free. If the agent has a partner account, they answer you directly." },
    vi: { t: "Chúng tôi hỏi trước khi bạn đi xem", b: "Khi bạn hỏi về một căn, chúng tôi hỏi môi giới xem nhà còn trống không. Nếu môi giới có tài khoản đối tác, họ trả lời bạn trực tiếp." },
  },
  {
    en: { t: "We help with the language", b: "We write to the agent in Vietnamese and to you in English." },
    vi: { t: "Chúng tôi hỗ trợ về ngôn ngữ", b: "Chúng tôi nhắn cho môi giới bằng tiếng Việt và cho bạn bằng tiếng Anh." },
  },
  {
    en: { t: "You can compare the price", b: "Our area pages show the typical asking rent by number of bedrooms, from the homes listed today." },
    vi: { t: "Bạn có thể so sánh giá", b: "Trang khu vực cho biết giá thuê phổ biến theo số phòng ngủ, tính từ các căn đang đăng hôm nay." },
  },
  {
    en: { t: "Start from abroad", b: "You can ask us before you arrive. We ask the agent for a viewing, in person or by video. View the home before you pay." },
    vi: { t: "Bắt đầu từ nước ngoài", b: "Bạn có thể hỏi chúng tôi trước khi đến. Chúng tôi đề nghị môi giới cho xem nhà, trực tiếp hoặc qua video. Hãy xem nhà trước khi trả tiền." },
  },
];

export default async function WhyUsPage() {
  const { total } = await searchPublicApartments({}, "recommended", 0, 0);
  const facts = [
    ...(total ? [<T key="n" en={`${total.toLocaleString("en-US")} homes listed today`} vi={`${total.toLocaleString("vi-VN")} căn đang đăng hôm nay`} />] : []),
    <T key="free" en="Free for renters" vi="Miễn phí cho người thuê" />,
    <T key="30" en="Homes come off the site 30 days after they were last posted or confirmed" vi="Tin tự gỡ 30 ngày sau lần đăng hoặc xác nhận gần nhất" />,
  ];
  return (
    <div className="min-h-screen bg-foam">
      <SectionHero
        variant="page"
        title={<T en="Who we are and what we do" vi="Chúng tôi là ai và làm gì" />}
        subtitle={<T en={SERVICE_DESCRIPTION.en} vi={SERVICE_DESCRIPTION.vi} />}
      />

      <Section bg="bg-foam">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="Who runs this" vi="Ai điều hành trang này" /></h2>
        <p className="mt-6 text-charcoal/80">
          <T
            en="Benji runs Da Nang Expat Rentals and writes the guides. The site started in 2026 to put homes for foreigners in one list, instead of many Facebook groups."
            vi="Benji điều hành Da Nang Expat Rentals và viết các bài hướng dẫn. Trang bắt đầu từ năm 2026, gom nhà cho người nước ngoài thuê vào một danh sách, thay vì nhiều nhóm Facebook."
          />
        </p>
        <ul className="mt-6 space-y-2 text-charcoal/80">
          {facts.map((fact) => (
            <li key={fact.key} className="flex gap-3">
              <span className="text-ocean" aria-hidden>✓</span>
              {fact}
            </li>
          ))}
        </ul>
      </Section>

      <Section bg="bg-white">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="How we help" vi="Chúng tôi giúp gì" /></h2>
        <div className="mt-10 space-y-8">
          {POINTS.map((pt) => (
            <div key={pt.en.t} className="rounded-soft border border-line bg-foam/50 p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-charcoal"><T en={pt.en.t} vi={pt.vi.t} /></h3>
              <p className="mt-4 text-charcoal/80"><T en={pt.en.b} vi={pt.vi.b} /></p>
            </div>
          ))}
        </div>
      </Section>

      <Section bg="bg-foam">
        <WhoDoesWhat />
      </Section>

      <Section bg="bg-white" className="text-center">
        <p className="text-lg text-charcoal/80"><T en="Ready to find your place?" vi="Sẵn sàng tìm nơi ở của bạn?" /></p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <CtaButton href="/contact" variant="primary"><T en="Get apartment matches" vi="Nhận gợi ý căn hộ" /></CtaButton>
          <CtaButton href="/apartments" variant="secondary"><T en="Browse apartments" vi="Xem căn hộ" /></CtaButton>
          <CtaButton href="/areas" variant="secondary"><T en="Neighbourhoods" vi="Khu vực" /></CtaButton>
        </div>
      </Section>
    </div>
  );
}
