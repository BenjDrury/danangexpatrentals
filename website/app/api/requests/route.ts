import { getApartmentById, getAreaBySlugOrId } from "@/lib/data";
import { createLead } from "@/lib/lead-service";
import { USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return optionsResponse();
}

export function GET() {
  return json({
    endpoint: "POST /api/requests",
    description:
      "Send a rental request to Da Nang Expat Rentals on behalf of a renter. Send JSON. Full schema at /openapi.json, guide at /for-ai.",
    usage_policy: USAGE_POLICY_SHORT,
    required: ["email", "user_consent"],
    optional: [
      "apartment",
      "area",
      "budget_range",
      "move_date",
      "length_of_stay",
      "whatsapp",
      "notes",
      "agent_name",
    ],
  });
}

function str(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t.slice(0, max) : null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(request: Request) {
  if (rateLimited(clientKey(request), 10, 10 * 60_000)) {
    return json({ ok: false, error: "Too many requests. Try again later." }, 429, {
      "Retry-After": "600",
    });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Body must be a JSON object." }, 400);
  }

  // Honeypot: real agents never fill this.
  if (str(body.website, 100)) return json({ ok: true, message: "Request received." });

  const errors: Record<string, string> = {};

  const email = str(body.email, 200);
  if (!email || !EMAIL_RE.test(email)) errors.email = "A valid renter email is required.";

  if (body.user_consent !== true) {
    errors.user_consent =
      "Must be true: confirm the renter asked you to send this and agreed to share their contact details with us.";
  }

  const moveDate = str(body.move_date, 40);
  if (moveDate && !DATE_RE.test(moveDate)) errors.move_date = "Use YYYY-MM-DD.";

  const whatsapp = str(body.whatsapp, 40);
  const notes = str(body.notes, 2000);

  if (Object.keys(errors).length) {
    return json({ ok: false, error: "Invalid request.", fields: errors }, 422);
  }

  // Apartment: accepts listing UUID, public slug, or the URL path segment.
  let apartmentId: string | null = null;
  let areaId: string | null = null;
  let listingUrl: string | null = null;
  const apartmentRef = str(body.apartment ?? body.apartment_id, 200);
  if (apartmentRef) {
    const ref = apartmentRef.replace(/^https?:\/\/[^/]+\/apartments\//i, "").replace(/\/+$/, "");
    const apartment = await getApartmentById(ref);
    if (!apartment) {
      return json(
        {
          ok: false,
          error: "Listing not found or no longer available. Use GET /api/listings to find current ones, or omit `apartment` to send a general request.",
          fields: { apartment: "Not found." },
        },
        404,
      );
    }
    apartmentId = apartment.id;
    areaId = apartment.area_id ?? null;
  }

  const areaRef = str(body.area, 100);
  let preferredArea = areaRef;
  if (!apartmentId && areaRef) {
    const area = await getAreaBySlugOrId(areaRef);
    if (area) {
      areaId = area.id;
      preferredArea = area.name ?? areaRef;
    }
  }

  const budget = str(body.budget_range, 80);
  const result = await createLead({
    email: email!,
    whatsapp,
    budget_range: budget,
    move_date: moveDate,
    length_of_stay: str(body.length_of_stay, 80),
    preferred_area: preferredArea,
    apartment_id: apartmentId,
    area_id: areaId,
    notes,
    channel: "ai_agent",
    agent_name: str(body.agent_name, 80),
  });

  if (!result.ok && result.tooMany) return json({ ok: false, error: "Too many requests. Try again later." }, 429, { "Retry-After": "3600" });
  if (!result.ok) return json({ ok: false, error: result.error }, 502);

  return json(
    {
      ok: true,
      type: apartmentId ? "apartment_request" : "general_request",
      message:
        "Request received. The renter gets an email straight away, and then a person from Da Nang Expat Rentals writes to them. No payment is needed.",
    },
    201,
    { "X-Content-Type-Options": "nosniff" },
  );
}

