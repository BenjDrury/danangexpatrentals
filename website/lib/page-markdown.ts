import { SITE_FAQS } from "@/app/lib/faqs";
import { STEPS, WHO_DOES_WHAT } from "@/app/lib/how-it-works-content";
import { CHANNELS, CHECK_OWNER, FAQS, IF_PAID, RED_FLAGS, SAFE_STEPS, SUMMARY, WATCH_ITEMS } from "@/app/lib/scam-content";
import { getAreaRents } from "@/lib/area-rents";
import { getApartments } from "@/lib/data";
import { rentsToMarkdown } from "@/lib/guide-markdown";
import { DEFAULT_DESCRIPTION, SERVICE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/seo";

/** Markdown twins of the key pages outside the guides. */
const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
const faqs = (items: { question: string; answer: string }[]) =>
  items.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n");
const link = (label: string, path: string) => `[${label}](${absoluteUrl(path)})`;

export const PAGE_MARKDOWN: Record<string, { path: string; body: () => Promise<string[]> | string[] }> = {
  home: {
    path: "/",
    body: async () => [
      `# ${SITE_NAME}`,
      `> ${DEFAULT_DESCRIPTION}`,
      SERVICE_DESCRIPTION.en,
      `Homes listed on ${new Date().toISOString().slice(0, 10)}: ${(await getApartments()).length.toLocaleString("en-US")}. Benji runs the site, which started in 2026.`,
      "Homes come from public posts by agents and owners, or from agents with a partner account. A home comes off the site 30 days after it was last posted or confirmed. When a renter asks about one, we ask the agent if it is still free. The deposit, agency fee and minimum lease are shown when the listing states them; otherwise ask the agent.",
      "Renters pay Da Nang Expat Rentals nothing. They sign with the owner or the owner’s agent and pay them directly, including any agency fee. Our part ends at signing; after that the landlord or agent handles repairs, bills, renewals and the deposit refund. Renters check the owner’s ID and ownership certificate (or written authority) at the viewing, before paying; the lease guide lists the documents. We do not inspect homes, check ownership or hold deposits.",
      list([
        `${link("Browse apartments", "/apartments")}: filter by area, bedrooms, price and lease length`,
        `${link("Neighbourhood guides", "/areas")}`,
        `${link("How it works", "/how-it-works")}`,
        `${link("Avoid rental scams", "/avoid-scams")}`,
        `${link("Living in Da Nang", "/moving-guide")}`,
        `${link("Get matched", "/contact")}`,
        `${link("For realtors and owners", "/partners")}`,
      ]),
      rentsToMarkdown(await getAreaRents()),
    ],
  },
  "avoid-scams": {
    path: "/avoid-scams",
    body: () => [
      "# How to avoid apartment scams in Da Nang",
      SUMMARY.en,
      "## What to watch out for",
      WATCH_ITEMS.map((i) => `### ${i.en.t}\n\n${i.en.b}`).join("\n\n"),
      "## Red flags",
      list(RED_FLAGS.map((f) => f.en)),
      "## Four steps that protect you",
      SAFE_STEPS.map((s, n) => `${n + 1}. **${s.en.t}.** ${s.en.b}`).join("\n"),
      "## How to check a landlord or agent in Da Nang",
      list(CHECK_OWNER.map((c) => c.en)),
      "## Where you find the listing changes the risk",
      list(CHANNELS.map((c) => `**${c.en.t}:** ${c.en.b}`)),
      "## If you’ve already sent money",
      list(IF_PAID.map((t) => t.en)),
      "## Common questions",
      faqs(FAQS),
    ],
  },
  "how-it-works": {
    path: "/how-it-works",
    body: () => [
      "# How finding your apartment with us works",
      STEPS.map((s, n) => `${n + 1}. **${s.en.t}.** ${s.en.b}`).join("\n"),
      "## Who does what",
      `| Step | Who |\n|---|---|\n${WHO_DOES_WHAT.map((r) => `| ${r.en.step} | ${r.en.who} |`).join("\n")}`,
      "## Common questions",
      faqs(SITE_FAQS.slice(0, 4)),
    ],
  },
  faq: { path: "/faq", body: () => ["# Renting in Da Nang: common questions", faqs(SITE_FAQS)] },
};

export async function pageMarkdown(name: string): Promise<string | null> {
  const page = PAGE_MARKDOWN[name];
  if (!page) return null;
  const parts = (await page.body()).filter(Boolean);
  return [...parts, `---\nSource: ${absoluteUrl(page.path)}`].join("\n\n") + "\n";
}
