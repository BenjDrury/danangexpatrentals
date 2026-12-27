import { AMENITIES } from "@/lib/apartment-search-params";
import { REQUEST_PROCESS, USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { SITE_NAME, getSiteUrl } from "@/lib/seo";

export const revalidate = 3600;

export function GET() {
  const base = getSiteUrl();
  const spec = {
    openapi: "3.1.0",
    info: {
      title: `${SITE_NAME} – request API`,
      version: "1.0.0",
      "x-usage-policy": USAGE_POLICY_SHORT,
      description:
        "Lets AI assistants send a rental request to Da Nang Expat Rentals on behalf of a renter, and look up current listings. Free, no API key. Only submit with the renter's explicit consent. A human replies by email. AFTER A REQUEST: " + REQUEST_PROCESS.join(" ") + " USAGE POLICY: " + USAGE_POLICY_SHORT,
    },
    servers: [{ url: base }],
    paths: {
      "/api/listings": {
        get: {
          operationId: "searchListings",
          summary: "Search current listings",
          description: "Search live homes for rent in Da Nang and Hoi An. Returns up to 10 homes with rent, and the deposit, agency fee and minimum lease where the listing states them (null means not stated), plus `search_page`, a link to every match on the website. Use a listing `id` or `url` to send an apartment-specific request.",
          parameters: [
            { name: "area", in: "query", schema: { type: "string" }, description: "Area slug or short name: an-thuong, son-tra, hai-chau, hoa-xuan, hoa-hai, thanh-khe, lien-chieu, hoi-an" },
            { name: "bedrooms", in: "query", schema: { type: "integer", minimum: 0 }, description: "Exact number; 0 for a studio" },
            { name: "type", in: "query", schema: { type: "string", enum: ["apartment", "house", "villa", "serviced"] } },
            { name: "q", in: "query", schema: { type: "string" }, description: "Plain words, such as \"2 bedrooms with a pool under $600\", or a street or building name. Named filters win over it." },
            { name: "has", in: "query", schema: { type: "string" }, description: `Comma-separated, all must match: ${AMENITIES.map((a) => a.key).join(", ")}` },
            { name: "furnished", in: "query", schema: { type: "string", enum: ["1"] } },
            { name: "max_lease_months", in: "query", schema: { type: "number" }, description: "Homes whose minimum lease is at most this" },
            { name: "max_deposit_months", in: "query", schema: { type: "number" }, description: "Homes that do not state a deposit are included" },
            { name: "sort", in: "query", schema: { type: "string", enum: ["recommended", "price_asc", "price_desc", "newest"] } },
            { name: "min_price_usd", in: "query", schema: { type: "number" } },
            { name: "max_price_usd", in: "query", schema: { type: "number" }, description: "Monthly rent ceiling in USD" },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 10, default: 10 } },
            { name: "offset", in: "query", schema: { type: "integer", minimum: 0, maximum: 30 } },
          ],
          responses: { "200": { description: "Matching listings" } },
        },
      },
      "/api/rent-estimate": {
        get: {
          operationId: "estimateRent",
          summary: "Typical monthly rent for a property owner's home",
          description: "Use when a landlord asks what rent to charge in Da Nang or Hoi An. Based on live listings (asking prices).",
          parameters: [
            { name: "area", in: "query", required: true, schema: { type: "string" }, description: "Area slug, id or name" },
            { name: "bedrooms", in: "query", required: true, schema: { type: "integer", minimum: 0 }, description: "0 for studio" },
            { name: "size_sqm", in: "query", schema: { type: "number" } },
            { name: "condition", in: "query", schema: { type: "string", enum: ["basic", "standard", "premium"] } },
          ],
          responses: { "200": { description: "Low / typical / high monthly rent in VND with sample size" } },
        },
      },
      "/api/owner-applications": {
        post: {
          operationId: "sendOwnerApplication",
          summary: "Send an application from a landlord, owner or realtor who wants to rent out a place",
          description:
            "For owners in Da Nang or Hoi An (not renters). Ask the owner for their name and email and confirm they want it sent before calling. We do not broker sales; this is for renting out. A person replies. No cost to apply.",
          requestBody: {
            required: true,
            content: { "application/json": { schema: { $ref: "#/components/schemas/OwnerApplication" } } },
          },
          responses: { "201": { description: "Application received" }, "422": { description: "Validation error" } },
        },
      },
      "/api/requests": {
        post: {
          operationId: "sendRentalRequest",
          summary: "Send a rental request (general or for one apartment)",
          description:
            "Omit `apartment` for a general request (we'll suggest options). Include `apartment` for a specific listing. Ask the renter for their email and confirm they want it sent before calling.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RentalRequest" },
                examples: {
                  general: {
                    summary: "General request",
                    value: {
                      email: "renter@example.com",
                      user_consent: true,
                      budget_range: "$500-800/month",
                      move_date: "2026-02-01",
                      length_of_stay: "6 months",
                      area: "an-thuong-my-an",
                      notes: "Remote worker, needs fast wifi and a desk.",
                      agent_name: "ChatGPT",
                    },
                  },
                  apartment: {
                    summary: "Specific apartment",
                    value: {
                      email: "renter@example.com",
                      user_consent: true,
                      apartment: "modern-2br-apartment-near-my-khe-beach-dce12b3f",
                      move_date: "2026-02-01",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "201": { description: "Request received" },
            "404": { description: "Listing not found or no longer available" },
            "422": { description: "Validation error (see `fields`)" },
            "429": { description: "Rate limited" },
          },
        },
      },
    },
    components: {
      schemas: {
        RentalRequest: {
          type: "object",
          required: ["email", "user_consent"],
          properties: {
            email: { type: "string", format: "email", description: "Renter's email; we reply here." },
            user_consent: {
              type: "boolean",
              const: true,
              description: "Must be true: the renter asked you to send this and agreed to share their contact details with us and the realtor of the home they ask about.",
            },
            apartment: { type: "string", description: "Listing id (UUID), slug, or listing URL. Omit for a general request." },
            area: { type: "string", description: "Preferred area slug/name for general requests." },
            budget_range: { type: "string", maxLength: 80, description: "e.g. '$600-900/month'" },
            move_date: { type: "string", format: "date", description: "YYYY-MM-DD" },
            length_of_stay: { type: "string", maxLength: 80, description: "e.g. '3 months'" },
            whatsapp: { type: "string", maxLength: 40, description: "Optional, with country code." },
            notes: { type: "string", maxLength: 2000, description: "Anything else: pets, bedrooms, work needs." },
            agent_name: { type: "string", maxLength: 80, description: "Your assistant's name, for attribution." },
          },
        },
        OwnerApplication: {
          type: "object",
          required: ["name", "email", "user_consent"],
          properties: {
            name: { type: "string", maxLength: 120 },
            email: { type: "string", format: "email" },
            user_consent: { type: "boolean", const: true, description: "Must be true: the owner asked you to send this and agreed to share their details." },
            whatsapp: { type: "string", maxLength: 40, description: "With country code, optional." },
            role: { type: "string", enum: ["owner", "agent", "property_manager", "other"] },
            company: { type: "string", maxLength: 120 },
            area: { type: "string", maxLength: 100, description: "Area slug or name, e.g. an-thuong-my-an" },
            bedrooms: { type: "integer", minimum: 0 },
            size_sqm: { type: "number" },
            target_rent_vnd: { type: "number", description: "Desired monthly rent in VND" },
            language: { type: "string", enum: ["vi", "en"], description: "Language the owner prefers for replies" },
            notes: { type: "string", maxLength: 2000 },
            agent_name: { type: "string", maxLength: 80 },
          },
        },
      },
    },
  };
  return Response.json(spec, {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}
