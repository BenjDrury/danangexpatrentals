import Link from "@/components/Link";
import { Section, SectionHero } from "@/app/components/sections";
import { CtaButton } from "@/app/components/CtaButton";
import { PARTNERS_WHATSAPP_URL } from "@/app/lib/contact-links";
import { BASE, GUIDES, OWNER_FAQS, PATHS, STEPS, UI, guidePath, type Locale, applyHref } from "@/lib/landlord/content";

export function LandlordHub({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  const apply = applyHref(locale);
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <SectionHero variant="page" title={t.hubTitle} subtitle={t.hubSubtitle} />

      <Section bg="bg-foam" className="!pt-0">
        <div className="flex flex-wrap justify-center gap-3">
          <CtaButton href={apply} variant="primary" event="landlord_apply_clicked" eventProps={{ locale, source: "hub_hero" }}>
            {t.cta}
          </CtaButton>
          <CtaButton href={PATHS[locale].calc} variant="secondary" event="landlord_calc_cta_clicked" eventProps={{ locale, source: "hub_hero" }}>
            {t.ctaCalc}
          </CtaButton>
          {PARTNERS_WHATSAPP_URL && (
            <CtaButton href={PARTNERS_WHATSAPP_URL} variant="secondary" event="partners_whatsapp_clicked" eventProps={{ locale, source: "landlord_hub" }}>
              {t.ctaWhatsApp}
            </CtaButton>
          )}
        </div>
      </Section>

      <Section bg="bg-white">
        <h2 className="font-display text-2xl font-semibold text-charcoal sm:text-3xl">{t.whyTitle}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {t.why.map((w) => (
            <li key={w} className="flex gap-3 rounded-soft border border-line bg-foam p-5 text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section bg="bg-foam">
        <h2 className="font-display text-2xl font-semibold text-charcoal sm:text-3xl">{t.stepsTitle}</h2>
        <ol className="mt-10 space-y-5">
          {STEPS[locale].map((s, i) => (
            <li key={s.title} className="flex gap-5 rounded-soft border border-line bg-white p-6 shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-quieter bg-ocean text-lg font-semibold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-charcoal">{s.title}</h3>
                <p className="mt-1.5 text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section bg="bg-white">
        <h2 className="font-display text-2xl font-semibold text-charcoal sm:text-3xl">{t.tools}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <Link href={PATHS[locale].calc} className="rounded-soft border border-line bg-foam p-6 transition hover:border-ocean/50">
            <h3 className="text-lg font-semibold text-charcoal">{t.toolsCalcTitle}</h3>
            <p className="mt-2 text-muted">{t.toolsCalcBody}</p>
          </Link>
          <Link href={PATHS[locale].prices} className="rounded-soft border border-line bg-foam p-6 transition hover:border-ocean/50">
            <h3 className="text-lg font-semibold text-charcoal">{t.toolsPricesTitle}</h3>
            <p className="mt-2 text-muted">{t.toolsPricesBody}</p>
          </Link>
        </div>

        <h2 className="mt-14 font-display text-2xl font-semibold text-charcoal sm:text-3xl">{t.guidesTitle}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {GUIDES.map((g) => (
            <li key={g.id}>
              <Link href={guidePath(g, locale)} className="block h-full rounded-soft border border-line bg-foam p-5 transition hover:border-ocean/50">
                <span className="font-semibold text-charcoal">{g[locale].title}</span>
                <span className="mt-2 block text-sm text-muted">{g[locale].description}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <Link href={PATHS[locale].guides} className="font-medium text-ocean hover:text-ocean-deep">
            {t.allGuides} →
          </Link>
        </p>
      </Section>

      <Section bg="bg-foam">
        <h2 className="font-display text-2xl font-semibold text-charcoal sm:text-3xl">{t.faqTitle}</h2>
        <dl className="mt-8 space-y-7">
          {OWNER_FAQS[locale].map((f) => (
            <div key={f.question}>
              <dt className="text-lg font-semibold text-charcoal">{f.question}</dt>
              <dd className="mt-2 text-muted">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section bg="bg-white" className="text-center">
        <h2 className="font-display text-2xl font-semibold text-charcoal sm:text-3xl">{t.finalTitle}</h2>
        <p className="mt-3 text-muted">{t.finalBody}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <CtaButton href={apply} variant="primary" event="landlord_apply_clicked" eventProps={{ locale, source: "hub_footer" }}>
            {t.cta}
          </CtaButton>
          {PARTNERS_WHATSAPP_URL && (
            <CtaButton href={PARTNERS_WHATSAPP_URL} variant="secondary" event="partners_whatsapp_clicked" eventProps={{ locale, source: "landlord_hub_footer" }}>
              {t.ctaWhatsApp}
            </CtaButton>
          )}
        </div>
      </Section>
    </div>
  );
}
