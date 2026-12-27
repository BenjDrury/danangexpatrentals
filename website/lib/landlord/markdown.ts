import { absoluteUrl, GUIDE_AUTHOR, SITE_NAME } from "@/lib/seo";
import { BASE, GUIDES, GUIDE_DISCLAIMER, OWNER_FAQS, PATHS, STEPS, UI, guidePath, type Guide, type Locale } from "./content";

export function guideToMarkdown(g: Guide, locale: Locale): string {
  const c = g[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  const sections = c.sections.map((s) => {
    const parts = [`## ${s.h}`];
    if (s.p?.length) parts.push(s.p.join("\n\n"));
    if (s.items?.length) parts.push(s.items.map((i) => `- ${i}`).join("\n"));
    if (s.faq?.length) parts.push(s.faq.map((f) => `**${f.question}**\n\n${f.answer}`).join("\n\n"));
    if (s.links?.length) parts.push(s.links.map((l) => `- [${l.label}](${l.href})`).join("\n"));
    return parts.join("\n\n");
  });
  return (
    [
      `# ${c.title}`,
      `> ${c.description}`,
      `Source: ${SITE_NAME} — ${absoluteUrl(guidePath(g, locale))} — ${locale === "vi" ? "Tác giả:" : "By"} ${GUIDE_AUTHOR} — Updated ${g.updated} — Language: ${locale === "vi" ? "Vietnamese" : "English"}`,
      `Other language: ${absoluteUrl(guidePath(g, other))}`,
      c.intro,
      ...sections,
      `---\n${GUIDE_DISCLAIMER[locale]}\n\n${locale === "vi" ? "Công cụ định giá cho thuê" : "Rent price calculator"}: ${absoluteUrl(PATHS[locale].calc)}`,
    ].join("\n\n") + "\n"
  );
}

export function hubToMarkdown(locale: Locale): string {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  return (
    [
      `# ${t.hubTitle}`,
      `> ${t.hubSubtitle}`,
      `Source: ${SITE_NAME} — ${absoluteUrl(BASE[locale])} — Other language: ${absoluteUrl(BASE[other])}`,
      `## ${t.stepsTitle}`,
      STEPS[locale].map((s, i) => `${i + 1}. **${s.title}** — ${s.body}`).join("\n"),
      `## ${t.whyTitle}`,
      t.why.map((w) => `- ${w}`).join("\n"),
      `## ${t.tools}`,
      [
        `- [${t.toolsCalcTitle}](${absoluteUrl(PATHS[locale].calc)}): ${t.toolsCalcBody}`,
        `- [${t.toolsPricesTitle}](${absoluteUrl(PATHS[locale].prices)}): ${t.toolsPricesBody}`,
        ...GUIDES.map((g) => `- [${g[locale].title}](${absoluteUrl(guidePath(g, locale))}): ${g[locale].description}`),
      ].join("\n"),
      `## ${t.faqTitle}`,
      OWNER_FAQS[locale].map((f) => `**${f.question}**\n\n${f.answer}`).join("\n\n"),
      `---\n${locale === "vi" ? "Đăng ký" : "Apply"}: ${absoluteUrl(locale === "vi" ? "/chu-nha/dang-ky" : "/partners/apply")}`,
    ].join("\n\n") + "\n"
  );
}

/** Everything for owners, both languages, for llms-full.txt. */
export function landlordFullText(): string {
  return [
    `# Landlord and owner section (Vietnamese and English)`,
    hubToMarkdown("vi"),
    ...GUIDES.map((g) => guideToMarkdown(g, "vi")),
    hubToMarkdown("en"),
    ...GUIDES.map((g) => guideToMarkdown(g, "en")),
  ].join("\n\n");
}
