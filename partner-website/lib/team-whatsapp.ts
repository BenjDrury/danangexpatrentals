import { WHATSAPP_NUMBER } from "backend";

/** Digits-only number of the Da Nang Expat Rentals team, or null when it is not configured. */
export const TEAM_WHATSAPP_DIGITS = (() => {
  const digits = (process.env.NEXT_PUBLIC_TEAM_WHATSAPP || WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return digits.length >= 8 ? digits : null;
})();

export function teamWhatsAppLink(text: string): string | null {
  return TEAM_WHATSAPP_DIGITS ? `https://wa.me/${TEAM_WHATSAPP_DIGITS}?text=${encodeURIComponent(text)}` : null;
}
