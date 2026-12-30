import { LEAD_NOTIFY_EMAIL, RESEND_FROM_EMAIL, RESEND_REPLY_TO_EMAIL } from "backend";
import { Resend } from "resend";
import { supabase } from "@/lib/supabase";
import { captureServer } from "@/lib/analytics-server";
import { USAGE_POLICY_SHORT } from "@/lib/ai-policy";
import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";

export const dynamic = "force-dynamic";
import { refusedByLimit } from "@/lib/form-limits";

const resend = new Resend(process.env.RESEND_API_KEY);

export function OPTIONS() {
  return optionsResponse();
}

export function GET() {
  return json({
    endpoint: "POST /api/owner-applications",
    description:
      "Send an interest/application from a property owner, landlord or realtor in Da Nang who wants to rent out a place through Da Nang Expat Rentals. A person replies by email or WhatsApp. Only send with the owner's explicit consent. Guide: /landlords (English) or /chu-nha (Vietnamese).",
    usage_policy: USAGE_POLICY_SHORT,
    required: ["name", "email", "user_consent"],
    optional: ["whatsapp", "role", "area", "bedrooms", "size_sqm", "target_rent_vnd", "company", "notes", "language", "agent_name"],
  });
}

function str(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t.slice(0, max) : null;
}
function numStr(v: unknown): string | null {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? String(n) : null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLES = new Set(["owner", "agent", "property_manager", "other"]);

export async function POST(request: Request) {
  if (rateLimited(`oa:${clientKey(request)}`, 5, 10 * 60_000)) {
    return json({ ok: false, error: "Too many requests. Try again later." }, 429, { "Retry-After": "600" });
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
  if (str(body.website, 100)) return json({ ok: true, message: "Application received." });

  const errors: Record<string, string> = {};
  const name = str(body.name, 120);
  if (!name) errors.name = "The owner's name is required.";
  const email = str(body.email, 200);
  if (!email || !EMAIL_RE.test(email)) errors.email = "A valid owner email is required.";
  if (body.user_consent !== true) {
    errors.user_consent =
      "Must be true: the owner asked you to send this and agreed to share their contact details with us.";
  }
  const roleRaw = str(body.role, 40);
  if (roleRaw && !ROLES.has(roleRaw)) errors.role = "Use one of: owner, agent, property_manager, other.";
  if (Object.keys(errors).length) return json({ ok: false, error: "Invalid request.", fields: errors }, 422);

  const whatsapp = str(body.whatsapp, 40);
  const area = str(body.area, 100);
  const language = str(body.language, 10);
  const agentName = str(body.agent_name, 80);
  const details = [
    area ? `Area: ${area}` : null,
    numStr(body.bedrooms) ? `Bedrooms: ${numStr(body.bedrooms)}` : null,
    numStr(body.size_sqm) ? `Size: ${numStr(body.size_sqm)} m²` : null,
    numStr(body.target_rent_vnd) ? `Target rent: ${numStr(body.target_rent_vnd)} VND/month` : null,
    language ? `Preferred language: ${language}` : null,
    str(body.notes, 2000),
    agentName ? `Sent via AI assistant: ${agentName}` : "Sent via AI assistant",
  ]
    .filter(Boolean)
    .join("\n");

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const { error } = await supabase.from("partner_applications").insert({
      name,
      email,
      whatsapp: whatsapp ?? "(not provided)",
      company_name: str(body.company, 120),
      facebook_page: null,
      role: roleRaw,
      areas: area,
      inventory_note: details,
      source: "ai_agent",
    });
    if (refusedByLimit(error)) return json({ ok: false, error: "Too many requests. Try again later." }, 429, { "Retry-After": "3600" });
    if (error) {
      console.error("Owner application insert error:", error);
      return json({ ok: false, error: "Could not save the application. Try again later." }, 502);
    }
  }

  if (LEAD_NOTIFY_EMAIL && process.env.RESEND_API_KEY) {
    try {
      await resend.emails.send({
        from: RESEND_FROM_EMAIL,
        replyTo: RESEND_REPLY_TO_EMAIL,
        to: LEAD_NOTIFY_EMAIL,
        subject: `Owner application (via AI): ${name}`,
        text: [`Name: ${name}`, `Email: ${email}`, whatsapp ? `WhatsApp: ${whatsapp}` : null, roleRaw ? `Role: ${roleRaw}` : null, details]
          .filter(Boolean)
          .join("\n"),
      });
    } catch (e) {
      console.error("Owner application notification error:", e);
    }
  }

  await captureServer("owner_application_submitted_server", { source: "ai_agent", has_area: !!area, has_agent_name: !!agentName });

  return json(
    {
      ok: true,
      message:
        "Application received. A person from Da Nang Expat Rentals will contact the owner by email or WhatsApp. There is no cost to apply.",
    },
    201,
    { "X-Content-Type-Options": "nosniff" },
  );
}
