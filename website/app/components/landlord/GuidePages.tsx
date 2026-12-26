import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { Section, SectionHero } from "@/app/components/sections";
import { CtaButton } from "@/app/components/CtaButton";
import { GUIDE_AUTHOR, articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
import { BASE, GUIDES, PATHS, UI, findGuide, guidePath, type Locale, applyHref } from "@/lib/landlord/content";
import { JsonLd } from "@/lib/landlord/JsonLd";

export function GuidesIndex({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t.breadcrumbHome, path: "/" },
            { name: t.hubCrumb, path: BASE[locale] },
            { name: t.guidesCrumb, path: PATHS[locale].guides },
          ]),
        ]}
      />
      <SectionHero variant="page" title={t.guidesIndexTitle} subtitle={t.guidesIndexSub} />
      <Section bg="bg-foam">
        <ul className="grid gap-5 sm:grid-cols-2">
          {GUIDES.map((g) => (
            <li key={g.id}>
              <Link href={guidePath(g, locale)} className="block h-full rounded-soft border border-line bg-white p-6 transition hover:border-ocean/50">
                <h2 className="text-lg font-semibold text-charcoal">{g[locale].title}</h2>
                <p className="mt-2 text-muted">{g[locale].description}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <Link href={BASE[locale]} className="font-medium text-ocean hover:text-ocean-deep">
            ← {t.hubCrumb}
          </Link>
        </p>
      </Section>
    </div>
  );
}

export function GuideArticlePage({ locale, slug }: { locale: Locale; slug: string }) {
  const guide = findGuide(locale, slug);
  if (!guide) notFound();
  const t = UI[locale];
  const g = guide[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  const path = guidePath(guide, locale);
  const faqs = g.sections.flatMap((s) => s.faq ?? []);
  const related = GUIDES.filter((x) => x.id !== guide.id).slice(0, 3);
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <JsonLd
        data={[
          { ...articleJsonLd({ title: g.title, description: g.description, path, dateModified: guide.updated, datePublished: guide.updated }), inLanguage: locale },
          breadcrumbJsonLd([
            { name: t.breadcrumbHome, path: "/" },
            { name: t.hubCrumb, path: BASE[locale] },
            { name: t.guidesCrumb, path: PATHS[locale].guides },
            { name: g.title, path },
          ]),
          ...(faqs.length ? [faqPageJsonLd(faqs)] : []),
        ]}
      />
      <article>
      <SectionHero variant="page" title={g.title} subtitle={g.intro} />
      <Section bg="bg-foam">
        <div className="mx-auto max-w-2xl">
          {g.sections.map((s) => (
            <section key={s.h} className="mb-10">
              <h2 className="font-display text-2xl font-semibold text-charcoal">{s.h}</h2>
              {s.p?.map((p) => (
                <p key={p} className="mt-4 text-base leading-relaxed text-muted">
                  {p}
                </p>
              ))}
              {s.items && (
                <ul className="mt-4 space-y-3 text-base leading-relaxed text-muted">
                  {s.items.map((i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              )}
              {s.faq?.map((f) => (
                <div key={f.question} className="mt-6">
                  <h3 className="font-semibold text-charcoal">{f.question}</h3>
                  <p className="mt-2 text-base leading-relaxed text-muted">{f.answer}</p>
                </div>
              ))}
              {s.links && (
                <ul className="mt-4 space-y-2">
                  {s.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="font-medium text-ocean hover:text-ocean-deep">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <p className="text-sm text-muted">
            {t.author}: {GUIDE_AUTHOR} · {t.lastReviewed}: {guide.updated}
          </p>

          <aside>
          <div className="mt-10 rounded-soft border border-line bg-white p-6">
            <p className="font-semibold text-charcoal">{t.calcCtaBox}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <CtaButton href={PATHS[locale].calc} variant="primary" event="landlord_calc_cta_clicked" eventProps={{ locale, source: `guide_${guide.id}` }}>
                {t.ctaCalc}
              </CtaButton>
              <CtaButton href={applyHref(locale)} variant="secondary" event="landlord_apply_clicked" eventProps={{ locale, source: `guide_${guide.id}` }}>
                {t.cta}
              </CtaButton>
            </div>
          </div>

          <h2 className="mt-14 font-display text-xl font-semibold text-charcoal">{t.readNext}</h2>
          <ul className="mt-4 space-y-2">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={guidePath(r, locale)} className="font-medium text-ocean hover:text-ocean-deep">
                  {r[locale].title}
                </Link>
              </li>
            ))}
          </ul>
          </aside>
        </div>
      </Section>
      </article>
    </div>
  );
}
