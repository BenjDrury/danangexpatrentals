import { EnglishOnly } from "@/components/EnglishOnly";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { Section, SectionHero } from "../components/sections";
import { TrackedLink } from "../components/TrackedLink";
import { SITE_FAQS, SITE_FAQS_VI } from "../lib/faqs";
import { T } from "@/components/T";
import { WHATSAPP_URL } from "../lib/contact-links";
import { buildPageMetadata, faqPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ — Renting in Da Nang",
  description:
    "Answers about fees, short and long stays, remote booking, availability checks, neighbourhoods, and how matching works with Da Nang Expat Rentals.",
  path: "/faq",
  markdownPath: "/md/page/faq",
});

export default function FaqPage() {
  const faqLd = faqPageJsonLd(SITE_FAQS);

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
        title={<T en="Frequently asked questions" vi="Câu hỏi thường gặp" />}
        subtitle={<T en="How matching works, what it costs, and what to expect when finding an apartment in Da Nang." vi="Cách chúng tôi gợi ý căn hộ, chi phí ra sao và bạn có thể mong đợi gì khi tìm nhà ở Đà Nẵng." />}
      />

      <Section bg="bg-foam">
        <dl className="mx-auto max-w-3xl space-y-10">
          {SITE_FAQS.map((faq, i) => (
            <div key={faq.question}>
              <dt className="font-display text-xl font-semibold tracking-tight text-charcoal">
                <T en={faq.question} vi={SITE_FAQS_VI[i]?.question ?? faq.question} />
              </dt>
              <dd className="mt-3 text-base leading-relaxed text-muted">
                <T en={faq.answer} vi={SITE_FAQS_VI[i]?.answer ?? faq.answer} />
              </dd>
            </div>
          ))}
        </dl>

        <div className="mx-auto mt-14 max-w-3xl border-t border-line pt-10 text-center">
          <p className="text-lg text-muted"><T en="Still unsure? Tell us what you need." vi="Vẫn còn băn khoăn? Cứ cho chúng tôi biết bạn cần gì." /></p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <TrackedLink
              href="/contact"
              event="contact_cta_clicked"
              eventProps={{ source: "faq" }}
              className="inline-flex rounded-quieter bg-ocean px-6 py-3 text-sm font-semibold text-white transition hover:bg-ocean-deep"
            >
              <T en="Get matched" vi="Nhận gợi ý căn hộ" />
            </TrackedLink>
            {WHATSAPP_URL ? (
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-quieter border border-line px-6 py-3 text-sm font-semibold text-charcoal transition hover:bg-sand"
              >
                <T en="Chat on WhatsApp" vi="Nhắn WhatsApp" />
              </a>
            ) : (
              <Link
                href="/how-it-works"
                className="inline-flex rounded-quieter border border-line px-6 py-3 text-sm font-semibold text-charcoal transition hover:bg-sand"
              >
                <T en="How it works" vi="Cách hoạt động" />
              </Link>
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}
