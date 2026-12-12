import type { Metadata } from "next";
import { Section, SectionHero } from "../components/sections";
import { CtaButton } from "../components/CtaButton";
import { T } from "@/components/T";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Why Foreigners Trust Us",
  description:
    "We confirm availability when you ask, work with English-friendly agents, and give honest pricing guidance. Find out why expats trust us to find rentals in Da Nang.",
  path: "/why-us",
});

const POINTS = [
  {
    en: { t: "Availability checks", b: "We don't just forward listing links. When you ask about a home, we check with the agent that it is still available. Listings come from public posts, so see the place before you pay." },
    vi: { t: "Kiểm tra còn trống", b: "Chúng tôi không chỉ chuyển link tin đăng. Khi bạn hỏi về một căn, chúng tôi hỏi lại môi giới xem nhà còn trống không. Tin lấy từ bài đăng công khai, nên hãy xem nhà trước khi trả tiền." },
  },
  {
    en: { t: "English-friendly agents", b: "We work with agents who can communicate in English. You get clear answers about contracts, deposits, and what's included — without the language stress." },
    vi: { t: "Môi giới nói được tiếng Anh", b: "Chúng tôi làm việc với những môi giới giao tiếp tiếng Anh tốt. Bạn được giải đáp rõ ràng về hợp đồng, tiền cọc và những gì đã bao gồm, không phải đau đầu vì rào cản ngôn ngữ." },
  },
  {
    en: { t: "Real pricing guidance", b: "We tell you if something looks overpriced for the area. Our goal is to get you a fair deal, not to push the highest-commission listing." },
    vi: { t: "Góp ý giá thật lòng", b: "Nếu một căn có vẻ đắt so với khu vực, chúng tôi sẽ nói thẳng. Mục tiêu là bạn có mức giá hợp lý, không phải đẩy căn có hoa hồng cao nhất." },
  },
  {
    en: { t: "Remote help", b: "WhatsApp, availability checks, and coordination with agents — even if you're not in Da Nang yet. We help you secure a place before you land, or find something fast once you're here." },
    vi: { t: "Hỗ trợ từ xa", b: "Nhắn qua WhatsApp, kiểm tra nhà còn trống, làm việc với môi giới thay bạn — kể cả khi bạn chưa đến Đà Nẵng. Chúng tôi giúp bạn chốt chỗ ở trước khi bay, hoặc tìm nhanh khi vừa đặt chân tới." },
  },
];

const QUOTES = [
  { en: "Found my apartment within 3 days after arriving. No runaround.", vi: "Mình tìm được căn hộ chỉ 3 ngày sau khi đến. Không bị loay hoay.", author: "Mark", country: "UK", sit: { en: "First time in Da Nang", vi: "Lần đầu đến Đà Nẵng" } },
  { en: "Way easier than dealing with random Facebook agents. They actually checked what was available.", vi: "Dễ hơn hẳn việc làm việc với các môi giới ngẫu nhiên trên Facebook. Họ thật sự kiểm tra xem nhà nào còn trống.", author: "Lisa", country: "Germany", sit: { en: "Remote worker", vi: "Làm việc từ xa" } },
  { en: "I was booking from abroad — they verified the place and the agent spoke English. Huge relief.", vi: "Mình đặt từ nước ngoài — họ kiểm tra căn nhà và môi giới nói được tiếng Anh. Nhẹ cả người.", author: "James", country: "Australia", sit: { en: "Booked before arrival", vi: "Đặt trước khi đến" } },
  { en: "Fair pricing and no pressure. Got a 1BR near the beach for what they said.", vi: "Giá hợp lý, không bị thúc ép. Mình thuê được căn 1 phòng ngủ gần biển đúng như giá họ nói.", author: "Sarah", country: "Canada", sit: { en: "6-month stay", vi: "Thuê 6 tháng" } },
];

export default function WhyUsPage() {
  return (
    <div className="min-h-screen bg-foam">
      <SectionHero
        variant="page"
        title={<T en="Why foreigners trust us to find apartments in Da Nang" vi="Vì sao người nước ngoài tin chúng tôi khi tìm nhà ở Đà Nẵng" />}
        subtitle={<T en="We built this because we saw how hard it was for expats to rent here. Here's what we do differently." vi="Chúng tôi làm trang này vì thấy việc thuê nhà ở đây khó khăn thế nào với người nước ngoài. Đây là điều chúng tôi làm khác đi." />}
      />

      <Section bg="bg-foam">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="Why we built this" vi="Vì sao chúng tôi làm điều này" /></h2>
        <p className="mt-6 text-charcoal/80">
          <T
            en="Renting in Da Nang as a foreigner often means: Facebook groups full of outdated listings, agents who don't speak clear English, prices that jump for foreigners, and real scam risk when you try to book before arriving. We got tired of watching people waste time and money — so we built one place to compare homes, and we check availability with the agent when you ask about one."
            vi="Thuê nhà ở Đà Nẵng khi là người nước ngoài thường nghĩa là: các nhóm Facebook đầy tin đã cũ, môi giới nói tiếng Anh khó hiểu, giá bị đẩy lên khi thấy là người nước ngoài, và nguy cơ lừa đảo thật sự khi đặt nhà trước lúc đến. Chúng tôi chán cảnh nhìn mọi người mất thời gian và tiền bạc, nên chúng tôi gom tin vào một nơi để dễ so sánh, và hỏi môi giới xem nhà còn trống không khi bạn quan tâm."
          />
        </p>
      </Section>

      <Section bg="bg-white">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="What makes us different" vi="Chúng tôi khác ở điểm nào" /></h2>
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
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="What expats say" vi="Người nước ngoài nói gì" /></h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {QUOTES.map((q) => (
            <blockquote key={q.author} className="rounded-soft border border-line bg-white p-8">
              <p className="text-charcoal/80">&ldquo;<T en={q.en} vi={q.vi} />&rdquo;</p>
              <footer className="mt-4 font-medium text-charcoal">— {q.author}, {q.country}</footer>
              <p className="mt-1 text-sm text-muted"><T en={q.sit.en} vi={q.sit.vi} /></p>
            </blockquote>
          ))}
        </div>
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
