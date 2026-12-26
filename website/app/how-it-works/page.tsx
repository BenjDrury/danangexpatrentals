import { EnglishOnly } from "@/components/EnglishOnly";
import type { Metadata } from "next";
import { Section, SectionHero } from "../components/sections";
import { CtaButton } from "../components/CtaButton";
import { SITE_FAQS, SITE_FAQS_VI } from "../lib/faqs";
import { T } from "@/components/T";
import { STEPS } from "../lib/how-it-works-content";
import { buildPageMetadata, faqPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How It Works",
  description:
    "Find out how we match you with apartments in Da Nang. Tell us your budget and timing — we check real availability and send options within 24 hours.",
  path: "/how-it-works",
  markdownPath: "/md/page/how-it-works",
});

const FAQ_ITEMS = SITE_FAQS.slice(0, 4);

export default function HowItWorksPage() {
  const faqLd = faqPageJsonLd(FAQ_ITEMS);

  return (
    <div className="min-h-screen bg-foam">
      <EnglishOnly>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      </EnglishOnly>
      <SectionHero
        variant="page"
        title={<T en="How finding your apartment with us works" vi="Tìm căn hộ cùng chúng tôi diễn ra thế nào" />}
        subtitle={<T en="Whether you’re already here or still planning — we check real availability and send options that fit how long you want to stay." vi="Dù bạn đã ở Đà Nẵng hay mới đang lên kế hoạch, chúng tôi kiểm tra nhà còn trống thật và gửi những lựa chọn hợp với thời gian bạn muốn ở." />}
      />

      <Section bg="bg-foam">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="Step-by-step process" vi="Các bước thực hiện" /></h2>
        <ol className="mt-10 space-y-8">
          {STEPS.map((item, idx) => (
            <li key={idx} className="flex gap-6 rounded-soft border border-line bg-white p-6 shadow-sm">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-quieter bg-ocean text-lg font-semibold text-white">
                {idx + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-charcoal"><T en={item.en.t} vi={item.vi.t} /></h3>
                <p className="mt-2 text-muted"><T en={item.en.b} vi={item.vi.b} /></p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section bg="bg-white">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="What happens after you submit" vi="Sau khi bạn gửi yêu cầu" /></h2>
        <ul className="mt-8 space-y-4 text-charcoal/80">
          <li className="flex gap-3">
            <span className="text-ocean">✓</span>
            <T en="You’ll get an email (or WhatsApp, if you left a number) to confirm we received your request." vi="Bạn sẽ nhận email (hoặc WhatsApp nếu để lại số) xác nhận chúng tôi đã nhận được yêu cầu." />
          </li>
          <li className="flex gap-3">
            <span className="text-ocean">✓</span>
            <T en="We confirm your budget, timing, and any area preferences." vi="Chúng tôi xác nhận lại ngân sách, thời gian và khu vực bạn thích." />
          </li>
          <li className="flex gap-3">
            <span className="text-ocean">✓</span>
            <T en="We send you options — usually within 24 hours." vi="Chúng tôi gửi gợi ý cho bạn — thường trong vòng 24 giờ." />
          </li>
          <li className="flex gap-3">
            <span className="text-ocean">✓</span>
            <T en="No obligation. If nothing fits, you’re not locked in." vi="Không ràng buộc. Nếu chưa có căn nào hợp, bạn không bị giữ chân." />
          </li>
        </ul>
      </Section>

      <Section bg="bg-foam">
        <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="FAQ" vi="Câu hỏi thường gặp" /></h2>
        <dl className="mt-10 space-y-8">
          {FAQ_ITEMS.map((faq, i) => (
            <div key={faq.question}>
              <dt className="text-lg font-semibold text-charcoal"><T en={faq.question} vi={SITE_FAQS_VI[i].question} /></dt>
              <dd className="mt-2 text-muted"><T en={faq.answer} vi={SITE_FAQS_VI[i].answer} /></dd>
            </div>
          ))}
        </dl>
        <p className="mt-8">
          <CtaButton href="/faq" variant="secondary">
            <T en="See all FAQs" vi="Xem tất cả câu hỏi" />
          </CtaButton>
        </p>
      </Section>

      <Section bg="bg-white" className="text-center">
        <p className="text-lg text-charcoal/80"><T en="Ready to get started?" vi="Sẵn sàng bắt đầu chưa?" /></p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <CtaButton href="/contact" variant="primary">
            <T en="Get apartment matches" vi="Nhận gợi ý căn hộ" />
          </CtaButton>
          <CtaButton href="/" variant="secondary">
            <T en="Back to home" vi="Về trang chủ" />
          </CtaButton>
        </div>
      </Section>
    </div>
  );
}
