import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Section } from "../components/sections";
import { CtaButton } from "../components/CtaButton";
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
    title: "Fake or outdated listings",
    body: "Photos and descriptions that don't match the place, or listings that are already rented. Often copied from other sites. Always verify current availability with the agent or a trusted middleman before you pay anything.",
  },
  {
    icon: "💸",
    title: "Deposit traps",
    body: "Being asked for a large deposit before you've seen the place or signed a contract. Or deposits that disappear if you back out. Legitimate agents and landlords usually have clear terms. Don't send money without a written agreement and, ideally, having seen the apartment (or a video tour).",
  },
  {
    icon: "📈",
    title: "Agent markups for foreigners",
    body: "Some agents quote higher prices to foreigners. Get a sense of typical rents for the area (we share this when we send options) and ask what's included. A trusted contact who knows local pricing helps.",
  },
  {
    icon: "✈️",
    title: "Remote booking risks",
    body: "Booking from abroad is convenient but riskier if you're dealing with strangers. Use someone who verifies availability and the agent, and who communicates clearly in English. Avoid paying big sums before you have a contract and a way to verify the place exists.",
  },
];

const RED_FLAGS = [
  "Pressure to pay a “holding” or “booking” fee before you’ve viewed the place.",
  "The person won’t do a live video call or let you see the apartment in person.",
  "The name on the lease doesn’t match the name on the bank account you’re asked to pay.",
  "No proof the person owns the apartment or has written authority to rent it out.",
  "A price far below similar places in the same area.",
  "Several months’ rent demanded upfront with no written agreement.",
];

const SAFE_STEPS = [
  { title: "See it first", text: "Visit in person, or do a live video walk-through at a time you choose." },
  { title: "Check who you’re dealing with", text: "Ask for proof of ownership or the owner’s written authority, and match names." },
  { title: "Read the lease", text: "Agree the deposit, refund terms, and what’s included in writing before paying." },
  { title: "Pay safely", text: "Pay only the party named on the lease, by bank transfer, and keep the receipt." },
];

const IF_PAID = [
  "Stop sending money, and don’t pay any “recovery” or “release” fees.",
  "Save every message, receipt, and bank record.",
  "Contact your bank straight away to ask about tracing the transfer.",
  "Report it to the local police.",
  "Warn the group or site where you found the listing.",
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
            Renting safely
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl text-balance">
            How to avoid apartment scams in Da Nang
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            Common risks when renting as a foreigner — and how to protect yourself.
          </p>
        </div>
      </header>

      <Section bg="bg-foam">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
            What to watch out for
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {WATCH_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-line bg-white p-6 shadow-[0_6px_24px_rgba(42,42,40,0.04)] sm:p-7"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ocean/10 text-xl" aria-hidden>
                  {item.icon}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-charcoal/75">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section bg="bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">Red flags</h2>
            <ul className="mt-5 space-y-3">
              {RED_FLAGS.map((f) => (
                <li key={f} className="flex gap-3 leading-relaxed text-charcoal/80">
                  <span className="mt-1 text-red-600" aria-hidden>⚠</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">Four steps that protect you</h2>
            <ol className="mt-5 space-y-3">
              {SAFE_STEPS.map((st, i) => (
                <li key={st.title} className="flex gap-4 rounded-2xl border border-line bg-foam p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ocean font-display text-sm font-semibold text-white" aria-hidden>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-medium text-charcoal">{st.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-charcoal/75">{st.text}</span>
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
            <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">If you’ve already sent money</h2>
            <ol className="mt-5 list-decimal space-y-2 pl-5 leading-relaxed text-charcoal/80 marker:font-semibold marker:text-ocean">
              {IF_PAID.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </div>

          <h2 className="mt-14 font-display text-xl font-semibold text-charcoal sm:text-2xl">Common questions</h2>
          <div className="mt-5 space-y-3">
            {FAQS.map((f) => (
              <details key={f.question} className="group rounded-2xl border border-line bg-white px-5 py-4 open:border-ocean/40 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-charcoal">
                  {f.question}
                  <span className="text-ocean transition group-open:rotate-180" aria-hidden>⌄</span>
                </summary>
                <p className="mt-3 leading-relaxed text-charcoal/75">{f.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            {[
              { href: "/moving-guide/rent-apartment-as-foreigner", t: "How to rent as a foreigner" },
              { href: "/moving-guide/apartment-viewing-checklist", t: "Apartment viewing checklist" },
              { href: "/moving-guide/lease-and-deposit", t: "What to check in a lease" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 font-medium text-charcoal transition hover:border-ocean hover:text-ocean"
              >
                {l.t}
                <span aria-hidden>→</span>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <Section bg="bg-white">
        <div className="mx-auto max-w-2xl rounded-soft border-2 border-ocean/30 bg-palm-soft/50 p-10 text-center">
          <h2 className="text-2xl font-semibold text-charcoal">
            That's why we verify apartments manually
          </h2>
          <p className="mt-6 text-charcoal/80">
            We don't just forward listing links. We check with agents that the place is still available and real. We work with people we know, and we give you honest pricing guidance. Less scam risk, less stress.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CtaButton href="/contact" variant="primary">
              Get verified apartment options
            </CtaButton>
            <CtaButton href="/apartments" variant="secondary">
              Browse apartments
            </CtaButton>
            <CtaButton href="/why-us" variant="secondary">
              Why trust us
            </CtaButton>
          </div>
        </div>
      </Section>
    </div>
  );
}
