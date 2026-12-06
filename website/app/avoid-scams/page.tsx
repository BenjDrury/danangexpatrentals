import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Section } from "../components/sections";
import { CtaButton } from "../components/CtaButton";
import { T } from "@/components/T";
import { breadcrumbJsonLd, buildPageMetadata, faqPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Avoid apartment scams in Da Nang",
  description:
    "Fake listings, deposit traps, agent markups, and remote booking risks in Da Nang. How we verify apartments and protect you.",
  path: "/avoid-scams",
  image: "/danang-hero-bg.jpg",
});

const WATCH_ITEMS = [
  {
    icon: "🏷️",
    en: { t: "Fake or outdated listings", b: "Photos and descriptions that don't match the place, or listings that are already rented. Often copied from other sites. Always verify current availability with the agent or a trusted middleman before you pay anything." },
    vi: { t: "Tin giả hoặc tin đã cũ", b: "Ảnh và mô tả không giống thực tế, hoặc nhà đã có người thuê. Tin thường bị sao chép từ nơi khác. Hãy luôn xác nhận nhà còn trống với môi giới hoặc người trung gian đáng tin trước khi trả bất cứ khoản nào." },
  },
  {
    icon: "💸",
    en: { t: "Deposit traps", b: "Being asked for a large deposit before you've seen the place or signed a contract. Or deposits that disappear if you back out. Legitimate agents and landlords usually have clear terms. Don't send money without a written agreement and, ideally, having seen the apartment (or a video tour)." },
    vi: { t: "Bẫy tiền cọc", b: "Bị yêu cầu cọc số tiền lớn khi chưa xem nhà hay ký hợp đồng, hoặc tiền cọc mất luôn nếu bạn đổi ý. Môi giới và chủ nhà đàng hoàng thường có điều khoản rõ ràng. Đừng chuyển tiền khi chưa có thỏa thuận bằng văn bản, và tốt nhất là đã xem nhà (hoặc xem qua video)." },
  },
  {
    icon: "📈",
    en: { t: "Agent markups for foreigners", b: "Some agents quote higher prices to foreigners. Get a sense of typical rents for the area (we share this when we send options) and ask what's included. A trusted contact who knows local pricing helps." },
    vi: { t: "Môi giới báo giá cao hơn cho người nước ngoài", b: "Một số môi giới nói giá cao hơn khi thấy khách là người nước ngoài. Hãy nắm mặt bằng giá của khu vực (chúng tôi chia sẻ khi gửi gợi ý) và hỏi rõ giá đã bao gồm những gì. Có người quen hiểu giá địa phương sẽ rất giúp ích." },
  },
  {
    icon: "✈️",
    en: { t: "Remote booking risks", b: "Booking from abroad is convenient but riskier if you're dealing with strangers. Use someone who verifies availability and the agent, and who communicates clearly in English. Avoid paying big sums before you have a contract and a way to verify the place exists." },
    vi: { t: "Rủi ro khi đặt nhà từ xa", b: "Đặt nhà từ nước ngoài thì tiện nhưng rủi ro hơn nếu làm việc với người lạ. Hãy nhờ người kiểm tra giúp nhà còn trống và môi giới là thật, và giao tiếp rõ ràng bằng tiếng Anh. Tránh chuyển số tiền lớn khi chưa có hợp đồng và chưa có cách xác minh căn nhà có thật." },
  },
];

const RED_FLAGS = [
  { en: "Pressure to pay a “holding” or “booking” fee before you’ve viewed the place.", vi: "Bị thúc ép trả phí “giữ chỗ” hoặc “đặt cọc” khi bạn chưa xem nhà." },
  { en: "The person won’t do a live video call or let you see the apartment in person.", vi: "Người kia không chịu gọi video trực tiếp, cũng không cho bạn đến xem nhà." },
  { en: "The name on the lease doesn’t match the name on the bank account you’re asked to pay.", vi: "Tên trên hợp đồng không khớp với tên chủ tài khoản ngân hàng bạn được bảo chuyển tiền." },
  { en: "No proof the person owns the apartment or has written authority to rent it out.", vi: "Không có giấy tờ chứng minh người đó sở hữu căn hộ hoặc được ủy quyền cho thuê bằng văn bản." },
  { en: "A price far below similar places in the same area.", vi: "Giá thấp hơn hẳn các căn tương tự trong cùng khu vực." },
  { en: "Several months’ rent demanded upfront with no written agreement.", vi: "Đòi trả trước nhiều tháng tiền thuê mà không có thỏa thuận bằng văn bản." },
];

const SAFE_STEPS = [
  { en: { t: "See it first", b: "Visit in person, or do a live video walk-through at a time you choose." }, vi: { t: "Xem nhà trước", b: "Đến xem trực tiếp, hoặc gọi video xem nhà ở thời điểm bạn chọn." } },
  { en: { t: "Check who you’re dealing with", b: "Ask for proof of ownership or the owner’s written authority, and match names." }, vi: { t: "Biết rõ bạn đang làm việc với ai", b: "Yêu cầu giấy tờ sở hữu hoặc ủy quyền của chủ nhà bằng văn bản, và đối chiếu tên." } },
  { en: { t: "Read the lease", b: "Agree the deposit, refund terms, and what’s included in writing before paying." }, vi: { t: "Đọc kỹ hợp đồng", b: "Thống nhất tiền cọc, điều kiện hoàn cọc và những gì đã bao gồm bằng văn bản trước khi trả tiền." } },
  { en: { t: "Pay safely", b: "Pay only the party named on the lease, by bank transfer, and keep the receipt." }, vi: { t: "Thanh toán an toàn", b: "Chỉ trả cho bên có tên trong hợp đồng, bằng chuyển khoản ngân hàng, và giữ lại biên lai." } },
];

const IF_PAID = [
  { en: "Stop sending money, and don’t pay any “recovery” or “release” fees.", vi: "Dừng chuyển tiền, và đừng trả bất kỳ khoản phí “lấy lại tiền” hay “giải tỏa” nào." },
  { en: "Save every message, receipt, and bank record.", vi: "Lưu lại mọi tin nhắn, biên lai và sao kê ngân hàng." },
  { en: "Contact your bank straight away to ask about tracing the transfer.", vi: "Liên hệ ngân hàng ngay để hỏi về việc truy soát giao dịch." },
  { en: "Report it to the local police.", vi: "Trình báo công an địa phương." },
  { en: "Warn the group or site where you found the listing.", vi: "Cảnh báo nhóm hoặc trang nơi bạn thấy tin đăng." },
];

const FAQS = [
  {
    question: "What is the most common rental scam in Da Nang?",
    answer:
      "Fake or copied listings that ask for a deposit or “holding” fee before you’ve seen the apartment. Never pay before you’ve viewed the place and checked who you’re paying.",
  },
  {
    question: "Is it safe to rent an apartment before I arrive?",
    answer:
      "It can be, with care: do a live video viewing, check ownership, read the lease, and pay only the party named on it. If in doubt, book a short stay first and sign once you’re in Da Nang.",
  },
  {
    question: "Should I pay a deposit before signing a lease?",
    answer:
      "Only after you’ve seen the apartment and agreed the terms in writing. Be cautious of any request for money before a lease exists.",
  },
];

const FAQS_VI = [
  { question: "Chiêu lừa thuê nhà phổ biến nhất ở Đà Nẵng là gì?", answer: "Tin giả hoặc tin sao chép, đòi bạn cọc hay “giữ chỗ” khi chưa xem căn hộ. Đừng bao giờ trả tiền trước khi xem nhà và biết rõ mình đang trả cho ai." },
  { question: "Thuê nhà trước khi đến Đà Nẵng có an toàn không?", answer: "Có thể, nếu bạn cẩn thận: xem nhà qua video trực tiếp, kiểm tra quyền sở hữu, đọc kỹ hợp đồng và chỉ trả cho bên có tên trong hợp đồng. Nếu còn lo, hãy thuê ngắn hạn trước và ký hợp đồng dài khi đã đến nơi." },
  { question: "Có nên đặt cọc trước khi ký hợp đồng không?", answer: "Chỉ sau khi bạn đã xem nhà và thỏa thuận các điều khoản bằng văn bản. Hãy thận trọng với mọi yêu cầu chuyển tiền khi chưa có hợp đồng." },
];


export default function AvoidScamsPage() {
  const jsonLd = [
    faqPageJsonLd(FAQS),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Avoid scams", path: "/avoid-scams" },
    ]),
  ];

  return (
    <div className="min-h-screen bg-foam">
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}

      <header className="relative isolate flex min-h-[360px] items-end overflow-hidden bg-charcoal sm:min-h-[460px]">
        <Image
          src="/danang-hero-bg.jpg"
          alt="Da Nang skyline and Dragon Bridge at sunset"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
          style={{ objectPosition: "50% 40%" }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-charcoal/10" aria-hidden />
        <div className="mx-auto w-full max-w-5xl px-5 pb-12 pt-32 sm:px-8 sm:pb-16">
          <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
            <T en="Renting safely" vi="Thuê nhà an toàn" />
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl text-balance">
            <T en="How to avoid apartment scams in Da Nang" vi="Cách tránh bị lừa khi thuê căn hộ ở Đà Nẵng" />
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            <T en="Common risks when renting as a foreigner — and how to protect yourself." vi="Những rủi ro thường gặp khi người nước ngoài thuê nhà — và cách tự bảo vệ mình." />
          </p>
        </div>
      </header>

      <Section bg="bg-foam">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
            <T en="What to watch out for" vi="Những điều cần cảnh giác" />
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {WATCH_ITEMS.map((item) => (
              <div
                key={item.en.t}
                className="rounded-2xl border border-line bg-white p-6 shadow-[0_6px_24px_rgba(42,42,40,0.04)] sm:p-7"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ocean/10 text-xl" aria-hidden>
                  {item.icon}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-charcoal"><T en={item.en.t} vi={item.vi.t} /></h3>
                <p className="mt-3 leading-relaxed text-charcoal/75"><T en={item.en.b} vi={item.vi.b} /></p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section bg="bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="Red flags" vi="Dấu hiệu đáng ngờ" /></h2>
            <ul className="mt-5 space-y-3">
              {RED_FLAGS.map((f) => (
                <li key={f.en} className="flex gap-3 leading-relaxed text-charcoal/80">
                  <span className="mt-1 text-red-600" aria-hidden>⚠</span>
                  <span><T en={f.en} vi={f.vi} /></span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="Four steps that protect you" vi="Bốn bước giúp bạn an toàn" /></h2>
            <ol className="mt-5 space-y-3">
              {SAFE_STEPS.map((st, i) => (
                <li key={st.en.t} className="flex gap-4 rounded-2xl border border-line bg-foam p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ocean font-display text-sm font-semibold text-white" aria-hidden>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-medium text-charcoal"><T en={st.en.t} vi={st.vi.t} /></span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-charcoal/75"><T en={st.en.b} vi={st.vi.b} /></span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section bg="bg-foam">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="If you’ve already sent money" vi="Nếu bạn đã lỡ chuyển tiền" /></h2>
            <ol className="mt-5 list-decimal space-y-2 pl-5 leading-relaxed text-charcoal/80 marker:font-semibold marker:text-ocean">
              {IF_PAID.map((t) => (
                <li key={t.en}><T en={t.en} vi={t.vi} /></li>
              ))}
            </ol>
          </div>

          <h2 className="mt-14 font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="Common questions" vi="Câu hỏi thường gặp" /></h2>
          <div className="mt-5 space-y-3">
            {FAQS.map((f, fi) => (
              <details key={f.question} className="group rounded-2xl border border-line bg-white px-5 py-4 open:border-ocean/40 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-charcoal">
                  <T en={f.question} vi={FAQS_VI[fi].question} />
                  <span className="text-ocean transition group-open:rotate-180" aria-hidden>⌄</span>
                </summary>
                <p className="mt-3 leading-relaxed text-charcoal/75"><T en={f.answer} vi={FAQS_VI[fi].answer} /></p>
              </details>
            ))}
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            {[
              { href: "/moving-guide/rent-apartment-as-foreigner", t: "How to rent as a foreigner", v: "Cách thuê nhà khi là người nước ngoài" },
              { href: "/moving-guide/apartment-viewing-checklist", t: "Apartment viewing checklist", v: "Danh sách kiểm tra khi xem nhà" },
              { href: "/moving-guide/lease-and-deposit", t: "What to check in a lease", v: "Cần kiểm tra gì trong hợp đồng" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 font-medium text-charcoal transition hover:border-ocean hover:text-ocean"
              >
                <T en={l.t} vi={l.v} />
                <span aria-hidden>→</span>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <Section bg="bg-white">
        <div className="mx-auto max-w-2xl rounded-soft border-2 border-ocean/30 bg-palm-soft/50 p-10 text-center">
          <h2 className="text-2xl font-semibold text-charcoal">
            <T en="That's why we verify apartments manually" vi="Vì vậy chúng tôi kiểm tra căn hộ thủ công" />
          </h2>
          <p className="mt-6 text-charcoal/80">
            <T en="We don't just forward listing links. We check with agents that the place is still available and real. We work with people we know, and we give you honest pricing guidance. Less scam risk, less stress." vi="Chúng tôi không chỉ chuyển link tin đăng. Chúng tôi hỏi môi giới xem nhà còn trống và có thật không, làm việc với những người chúng tôi biết, và góp ý giá thật lòng. Ít rủi ro lừa đảo hơn, đỡ căng thẳng hơn." />
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CtaButton href="/contact" variant="primary">
              <T en="Get verified apartment options" vi="Nhận gợi ý căn hộ đã kiểm tra" />
            </CtaButton>
            <CtaButton href="/apartments" variant="secondary">
              <T en="Browse apartments" vi="Xem căn hộ" />
            </CtaButton>
            <CtaButton href="/why-us" variant="secondary">
              <T en="Why trust us" vi="Vì sao nên tin chúng tôi" />
            </CtaButton>
          </div>
        </div>
      </Section>
    </div>
  );
}
