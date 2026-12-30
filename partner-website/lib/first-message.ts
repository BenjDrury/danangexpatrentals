import { findContact } from "types";

/** A home of the company that is close to what a renter asked for. */
export type MatchingHome = {
  id: string;
  title: string;
  /** For the web address. */
  slug: string | null;
  priceUsd: number | null;
  bedrooms: number | null;
};

function line(h: MatchingHome): string {
  const title = h.title.trim();
  // A phone number in a title may not go out in a chat.
  const name = !title || findContact(title) ? "A home on Da Nang Expat Rentals" : title.length > 90 ? `${title.slice(0, 89).trimEnd()}…` : title;
  const facts = [
    h.priceUsd ? `$${Math.round(h.priceUsd).toLocaleString("en-US")} a month` : null,
    h.bedrooms == null ? null : h.bedrooms === 0 ? "studio" : h.bedrooms === 1 ? "1 bedroom" : `${h.bedrooms} bedrooms`,
  ].filter(Boolean);
  return facts.length ? `${name} (${facts.join(", ")})` : name;
}

/**
 * What a realtor's first message to a renter says. In English, which most renters here read; they can translate it.
 * The first home also shows as a card below the message. The realtor sees this text before it goes out.
 */
export function firstMessage(homes: MatchingHome[]): string {
  const [first, ...more] = homes;
  if (!first) return "";
  const parts = [`Hello! I saw that you're looking for a home. I have one that is close to what you asked for:\n${line(first)}`];
  if (more.length) {
    parts.push(
      `${more.length === 1 ? "This one could fit too" : "These could fit too"}:\n${more
        .map((h) => `${line(h)}\nhttps://danangexpatrentals.com/apartments/${h.slug || h.id}`)
        .join("\n")}`,
    );
  }
  parts.push("Would you like to know more, or see it? Just answer here.");
  return parts.join("\n\n");
}
