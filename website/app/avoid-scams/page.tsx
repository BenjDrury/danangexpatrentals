import { EnglishOnly } from "@/components/EnglishOnly";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { Section } from "../components/sections";
import { CtaButton } from "../components/CtaButton";
import { T } from "@/components/T";
import {
  CHANNELS,
  CHECK_OWNER,
  FAQS,
  FAQS_VI,
  IF_PAID,
  RED_FLAGS,
  SAFE_STEPS,
  SUMMARY,
  WATCH_ITEMS,
} from "@/app/lib/scam-content";
import { breadcrumbJsonLd, buildPageMetadata, faqPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Avoid apartment scams in Da Nang",
  description:
    "Fake listings, deposit traps, agent markups, and remote booking risks in Da Nang. How to check a listing before you pay.",
  path: "/avoid-scams",
  image: "/danang-hero-bg.jpg",
  markdownPath: "/md/page/avoid-scams",
});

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
      <EnglishOnly>
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}
      </EnglishOnly>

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
          <p className="mb-12 rounded-2xl border border-ocean/30 bg-white p-6 text-lg leading-relaxed text-charcoal/85">
            <T en={SUMMARY.en} vi={SUMMARY.vi} />
          </p>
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
          <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="How to check a landlord or agent in Da Nang" vi="Cách kiểm tra chủ nhà hoặc môi giới ở Đà Nẵng" /></h2>
          <ul className="mt-5 space-y-3 rounded-2xl border border-line bg-white p-6 sm:p-8">
            {CHECK_OWNER.map((c) => (
              <li key={c.en} className="flex gap-3 leading-relaxed text-charcoal/80">
                <span className="text-ocean" aria-hidden>✓</span>
                <span><T en={c.en} vi={c.vi} /></span>
              </li>
            ))}
          </ul>

          <h2 className="mt-14 font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="Where you find the listing changes the risk" vi="Nguồn tin khác nhau, rủi ro khác nhau" /></h2>
          <dl className="mb-14 mt-5 grid gap-4 sm:grid-cols-2">
            {CHANNELS.map((c) => (
              <div key={c.en.t} className="rounded-2xl border border-line bg-white p-5">
                <dt className="font-medium text-charcoal"><T en={c.en.t} vi={c.vi.t} /></dt>
                <dd className="mt-2 text-sm leading-relaxed text-charcoal/75"><T en={c.en.b} vi={c.vi.b} /></dd>
              </div>
            ))}
          </dl>

          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl"><T en="If you’ve already sent money" vi="Nếu bạn đã lỡ chuyển tiền" /></h2>
            <ol className="mt-5 list-decimal space-y-2 pl-5 leading-relaxed text-charcoal/80 marker:font-semibold marker:text-ocean">
              {IF_PAID.map((t) => (
                <li key={t.en}><T en={t.en} vi={t.vi} /></li>
              ))}
            </ol>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-muted">
            <T en="Vietnam’s police emergency number is 113. General warning signs of fake rental listings are also described by the " vi="Số khẩn cấp của công an là 113. Các dấu hiệu chung của tin cho thuê giả cũng được mô tả bởi " />
            <a className="underline" href="https://consumer.ftc.gov/articles/rental-listing-scams" target="_blank" rel="noopener noreferrer">US Federal Trade Commission</a>.
          </p>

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
            <T en="How we help" vi="Chúng tôi hỗ trợ thế nào" />
          </h2>
          <p className="mt-6 text-charcoal/80">
            <T en="When you ask about a home, we check with the agent that it is still available, tell you whether the price is fair for the area, and introduce you so you can arrange a viewing. Listings come off the site 30 days after they were last posted or confirmed. At the viewing, you check the owner’s documents with the steps above, and you pay only the person named on the lease. Our help is free for renters." vi="Khi bạn hỏi về một căn, chúng tôi hỏi lại môi giới xem nhà còn trống, cho bạn biết giá có hợp lý với khu vực không, và giới thiệu để bạn hẹn xem nhà. Tin đăng tự gỡ khỏi trang 30 ngày sau lần đăng hoặc xác nhận gần nhất. Khi xem nhà, bạn kiểm tra giấy tờ của chủ nhà theo các bước ở trên, và chỉ trả tiền cho người có tên trong hợp đồng. Chúng tôi hỗ trợ người thuê miễn phí." />
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CtaButton href="/contact" variant="primary">
              <T en="Get apartment options" vi="Nhận gợi ý căn hộ" />
            </CtaButton>
            <CtaButton href="/apartments" variant="secondary">
              <T en="Browse apartments" vi="Xem căn hộ" />
            </CtaButton>
            <CtaButton href="/why-us" variant="secondary">
              <T en="Why use us" vi="Vì sao chọn chúng tôi" />
            </CtaButton>
          </div>
        </div>
      </Section>
    </div>
  );
}
