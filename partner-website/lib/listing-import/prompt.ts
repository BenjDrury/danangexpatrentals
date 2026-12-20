import { LISTING_FEATURE_OPTIONS } from "@/lib/listing-features";

/** Longest post we send to the model (characters). Longer text is cut. */
export const MAX_POST_CHARS = 4000;

export function listingImportSystemPrompt(areas: { id: string; name: string }[]): string {
  const areaList = areas.map((a) => `- "${a.id}": ${a.name}`).join("\n");
  return `You turn ONE rental post (often Vietnamese, from Facebook or Zalo) into a draft listing for an English-language expat rentals site in Da Nang and Hoi An. Reply with ONE raw JSON object, no markdown.

Use null for anything the post does not state. Never guess amenities, sizes or dates.

{
 "title": "<English, max 90 chars, e.g. '2BR apartment with balcony near My Khe beach'>",
 "description": "<clear English description in 2-5 short sentences. NO phone, email, Zalo, WhatsApp, Telegram, links or agent names>",
 "area_id": "<the closest id below, or null if the post names no place>",
 "rent_amount": <number or null>,
 "rent_currency": "VND" | "USD" | null,
 "bedrooms": <integer, 0 for studio, or null>,
 "bathrooms": <number or null>,
 "size_sqm": <number or null>,
 "property_type": "apartment" | "house" | "villa" | "serviced" | null,
 "utilities_included": "not_included" | "partial" | "included" | null,
 "deposit_months": <number or null>,
 "agency_fee_months": <number or null>,
 "min_lease_months": <integer or null>,
 "available_from": "<YYYY-MM-DD or null>",
 "features": [<only labels from FEATURES that the post states>]
}

Rent is monthly. "7 triệu", "7tr", "7,000,000", "7 million" are VND (7000000); "$300" is USD. A range: the lower figure.
Bedrooms: "1PN", "2 phòng ngủ", "2BR", "1+1" (= 2), "studio" or "căn hộ mini" (= 0).
"Cọc 1 tháng" = deposit_months 1. "Hợp đồng 6 tháng" or "thuê tối thiểu 6 tháng" = min_lease_months 6.
"Bao điện nước" = utilities included; "chưa bao điện nước" = not included.
"Full nội thất" = "Furnished"; "nội thất cơ bản" = "Semi-furnished". "Hồ bơi" = "Pool". "Thang máy" = "Elevator". "Máy giặt" = "Washing machine". "Ban công" = "Balcony". "View biển" = "Sea view".

FEATURES: ${LISTING_FEATURE_OPTIONS.join(", ")}

AREAS:
${areaList}`;
}
