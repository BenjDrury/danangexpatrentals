import { SITE_FAQS } from "@/app/lib/faqs";
import { STEPS } from "@/app/lib/how-it-works-content";
import { CHANNELS, CHECK_OWNER, FAQS, IF_PAID, RED_FLAGS, SAFE_STEPS, SUMMARY, WATCH_ITEMS } from "@/app/lib/scam-content";
import { getAreaRents } from "@/lib/area-rents";
import { rentsToMarkdown } from "@/lib/guide-markdown";
import { DEFAULT_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/seo";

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
      "Apartment listings and free matching for foreigners renting in Da Nang and Hoi An, Vietnam. Renters pay nothing for the matching service.",
      "How the service works: renters tell us their budget, dates and area; we check availability with English-friendly local agents and send a shortlist within 24 hours, then introduce the renter to the agent and help with viewings and pricing guidance. Matching is free for renters.",
      "Listings come from public posts by agents and owners. Each shows the deposit and agency fee, plus the minimum lease when the post states one, and is removed automatically 30 days after it was last posted or confirmed. Availability is re-checked with the agent when a renter asks about a home.",
      "Renters sign the lease with the owner or the owner’s agent and pay them directly; Da Nang Expat Rentals is not a party to the lease, does not hold deposits, and its role ends at signing; after that the landlord or agent handles repairs, bills, renewals and the deposit. Any agency fee is set by the agent and shown on the listing. Before paying, renters check the owner’s ID and ownership certificate (or written authority) at the viewing; the lease guide lists the documents.",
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
