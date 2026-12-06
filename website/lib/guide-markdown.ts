import type { GuideArticle, GuideBlock } from "@/app/lib/living-guide";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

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

export function guideToMarkdown(a: GuideArticle): string {
  const url = absoluteUrl(`/moving-guide/${a.slug}`);
  return [
    `# ${a.title}`,
    `> ${a.summary}`,
    `Source: ${SITE_NAME} — ${url}${a.updated ? ` — Updated ${a.updated}` : ""}`,
    ...a.blocks.map(blockToMd).filter(Boolean),
    `---\nFind verified apartments in Da Nang: ${absoluteUrl("/apartments")}`,
  ].join("\n\n") + "\n";
}

export const MD_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  Vary: "Accept",
};
