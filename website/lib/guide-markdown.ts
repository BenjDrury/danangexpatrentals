import type { GuideArticle, GuideBlock } from "@/app/lib/living-guide";
import { absoluteUrl, GUIDE_AUTHOR, SITE_NAME } from "@/lib/seo";
import { GUIDE_ANSWERS, RENTS_FIRST } from "@/app/lib/guide-answers";
import { rentDate, type AreaRents } from "@/lib/area-rents";
import type { GuideFacts } from "@/lib/guide-facts";

export function rentsToMarkdown(r: AreaRents): string {
  if (!r.rows.length) return "";
  const cell = (c: AreaRents["rows"][number]["cells"][number]) => (c ? `${c.price} (${c.n})` : "—");
  return [
    "## Monthly asking rents by area",
    `| Area | Studio | 1 bedroom | 2 bedrooms |\n|---|---|---|---|\n${r.rows
      .map((row) => `| [${row.name}](${absoluteUrl(row.path)}) | ${row.cells.map(cell).join(" | ")} |`)
      .join("\n")}`,
    `Median asking rent in VND from listings live on ${SITE_NAME} on ${rentDate(r.date)}; number of listings in brackets. Advertised prices, not signed rents.`,
  ].join("\n\n");
}

const mdRow = (cells: string[]) => `| ${cells.join(" | ")} |`;

function factsToMarkdown(f: GuideFacts): string {
  return [
    `## ${f.title.en}`,
    [
      mdRow(f.head.map((h) => h.en)),
      mdRow(f.head.map(() => "---")),
      ...f.rows.map((r) => mdRow([r.href ? `[${r.label.en}](${absoluteUrl(r.href)})` : r.label.en, ...r.cells.map((c) => c.en)])),
    ].join("\n"),
    f.note.en,
  ].join("\n\n");
}

function blockToMd(b: GuideBlock): string {
  switch (b.type) {
    case "intro":
      return b.text;
    case "paragraph": {
      const link = b.href
        ? `\n\n[${b.linkLabel ?? b.href}](${b.href.startsWith("http") ? b.href : absoluteUrl(b.href)})`
        : "";
      return `${b.title ? `## ${b.title}\n\n` : ""}${b.text}${link}`;
    }
    case "list":
    case "tips":
      return `## ${b.title}\n\n${b.items.map((i) => `- ${i}`).join("\n")}`;
    case "prices":
      return `## ${b.title}\n\n| Item | Typical price | Notes |\n|---|---|---|\n${b.rows
        .map((r) => `| ${r.item} | ${r.price} | ${r.note ?? ""} |`)
        .join("\n")}${b.footnote ? `\n\n${b.footnote}` : ""}`;
    case "compare":
      return `## ${b.title}\n\n${[
        mdRow(["", ...b.columns]),
        mdRow(["", ...b.columns].map(() => "---")),
        ...b.rows.map((r) => mdRow([r.label, ...r.cells])),
      ].join("\n")}`;
    case "links":
      return `## ${b.title}\n\n${b.items
        .map((i) => `- [${i.label}](${i.href.startsWith("http") ? i.href : absoluteUrl(i.href)})${i.note ? ` — ${i.note}` : ""}`)
        .join("\n")}`;
    case "faq":
      return `## ${b.title}\n\n${b.items.map((i) => `**${i.question}**\n\n${i.answer}`).join("\n\n")}`;
    case "figure":
      return `![${b.alt}](${absoluteUrl(b.src)})${b.caption ? `\n\n*${b.caption}*` : ""}`;
    case "tour":
      return `## ${b.title}\n\n${b.tagline}\n\n- Duration: ${b.duration}\n- Cost: ${b.cost}\n\n${b.steps
        .map((s, n) => `${n + 1}. ${s}`)
        .join("\n")}${b.tip ? `\n\nTip: ${b.tip}` : ""}`;
    default:
      return "";
  }
}

export function guideToMarkdown(a: GuideArticle, rents?: AreaRents, facts?: GuideFacts): string {
  const url = absoluteUrl(`/moving-guide/${a.slug}`);
  return [
    `# ${a.title}`,
    `> ${a.summary}`,
    `Source: ${SITE_NAME} — ${url} — By ${GUIDE_AUTHOR}, who runs the site (${absoluteUrl("/why-us")})${a.published ? ` — Published ${a.published}` : ""}${a.updated ? ` — Updated ${a.updated}` : ""}`,
    ...[
      [GUIDE_ANSWERS[a.slug]?.en, ...(facts?.text.map((t) => t.en) ?? [])].filter(Boolean).join(" "),
      facts ? factsToMarkdown(facts) : "",
      rents && RENTS_FIRST.includes(a.slug) ? rentsToMarkdown(rents) : "",
      ...a.blocks.map(blockToMd),
      rents && !RENTS_FIRST.includes(a.slug) ? rentsToMarkdown(rents) : "",
    ].filter(Boolean),
    `---\nFind apartments in Da Nang: ${absoluteUrl("/apartments")}`,
  ].join("\n\n") + "\n";
}

export const MD_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  Vary: "Accept",
};
