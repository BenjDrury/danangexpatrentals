import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { apartmentSlugUrl } from "@/lib/apartment-slug";
import { buildInviteMessages, buildRealtorMessages } from "@/lib/outreach-messages";
import { normalizeWhatsApp } from "@/lib/whatsapp-account";

export type TaskView = {
  id: string;
  createdAt: string;
  dueAt: string | null;
  doneAt: string | null;
  kind: "contact_realtor" | "invite_realtor" | "custom" | "reminder";
  title: string;
  notes: string | null;
  lead: { id: string; email: string | null; moveDate: string | null; budget: string | null; area: string | null } | null;
  apartment: { id: string; title: string; price: string | null; url: string } | null;
  realtor: {
    id: string;
    name: string;
    /** Digits with country code, for wa.me. */
    whatsapp: string | null;
    phone: string | null;
    pageUrl: string | null;
    claimed: boolean;
    messageCount: number;
    repliedBefore: boolean;
    /** Live listings we show for them. */
    liveListings: number;
  } | null;
  messages: { first: string; followup: string } | null;
  /** Which message fits: "followup" when we already have a chat with this realtor. */
  suggested: "first" | "followup";
};

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);

/**
 * open: to do now (no due date, or due already). upcoming: due later, soonest first; they move to
 * open on their due date, the same moment the daily reminder email picks them up.
 */
export async function getTasks(): Promise<{
  open: TaskView[];
  upcoming: TaskView[];
  done: TaskView[];
  missingTable: boolean;
}> {
  if (!(await requireAdmin())) return { open: [], upcoming: [], done: [], missingTable: false };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("admin_tasks")
    .select("id, created_at, kind, title, notes, lead_id, apartment_id, estate_company_id, due_at, done_at")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) return { open: [], upcoming: [], done: [], missingTable: true };
  const tasks = (data ?? []) as Row[];

  const ids = (k: string) => [...new Set(tasks.map((t) => str(t[k])).filter((v): v is string => !!v))];
  const leadIds = ids("lead_id");
  const aptIds = ids("apartment_id");
  const companyIds = ids("estate_company_id");

  const [leads, apts, companies, comms, companyListings] = await Promise.all([
    leadIds.length
      ? supabase.from("leads").select("id, email, move_date, budget_range, preferred_area").in("id", leadIds)
      : { data: [] as Row[] },
    aptIds.length
      ? supabase.from("apartments").select("id, title, price_display, public_slug").in("id", aptIds)
      : { data: [] as Row[] },
    companyIds.length
      ? supabase
          .from("estate_companies")
          .select("id, name, contact_phone, contact_whatsapp, page_url, claimed_at, profile_user_id")
          .in("id", companyIds)
      : { data: [] as Row[] },
    companyIds.length
      ? supabase.from("partner_communications").select("estate_company_id, direction").in("estate_company_id", companyIds)
      : { data: [] as Row[] },
    companyIds.length
      ? supabase
          .from("apartments")
          .select("estate_company_id")
          .in("estate_company_id", companyIds)
          .eq("status", "available")
          .limit(10000)
      : { data: [] as Row[] },
  ]);
  const liveCount = new Map<string, number>();
  for (const a of (companyListings.data ?? []) as Row[]) {
    const k = String(a.estate_company_id);
    liveCount.set(k, (liveCount.get(k) ?? 0) + 1);
  }

  const byId = (rows: Row[] | null) => new Map((rows ?? []).map((r) => [String(r.id), r]));
  const leadMap = byId(leads.data as Row[] | null);
  const aptMap = byId(apts.data as Row[] | null);
  const coMap = byId(companies.data as Row[] | null);
  const commStats = new Map<string, { n: number; replied: boolean }>();
  for (const c of (comms.data ?? []) as Row[]) {
    const k = String(c.estate_company_id);
    const s = commStats.get(k) ?? { n: 0, replied: false };
    s.n += 1;
    if (c.direction === "inbound") s.replied = true;
    commStats.set(k, s);
  }

  const views = tasks.map((t): TaskView => {
    const lead = leadMap.get(String(t.lead_id));
    const apt = aptMap.get(String(t.apartment_id));
    const co = coMap.get(String(t.estate_company_id));
    const stats = co ? commStats.get(String(co.id)) : undefined;
    const aptView = apt
      ? {
          id: String(apt.id),
          title: String(apt.title ?? "Apartment"),
          price: str(apt.price_display),
          url: apartmentSlugUrl({ id: String(apt.id), title: String(apt.title ?? ""), public_slug: str(apt.public_slug) }),
        }
      : null;
    const waRaw = str(co?.contact_whatsapp) || str(co?.contact_phone);
    const realtor = co
      ? {
          id: String(co.id),
          name: String(co.name),
          whatsapp: waRaw ? normalizeWhatsApp(waRaw) : null,
          phone: str(co.contact_phone),
          pageUrl: str(co.page_url),
          claimed: !!(co.claimed_at || co.profile_user_id),
          messageCount: stats?.n ?? 0,
          repliedBefore: stats?.replied ?? false,
          liveListings: liveCount.get(String(co.id)) ?? 0,
        }
      : null;
    const kind: TaskView["kind"] =
      t.kind === "contact_realtor" || t.kind === "invite_realtor" || t.kind === "reminder" ? t.kind : "custom";
    return {
      id: String(t.id),
      createdAt: String(t.created_at),
      dueAt: str(t.due_at),
      doneAt: str(t.done_at),
      kind,
      title: String(t.title),
      notes: str(t.notes),
      lead: lead
        ? {
            id: String(lead.id),
            email: str(lead.email),
            moveDate: str(lead.move_date),
            budget: str(lead.budget_range),
            area: str(lead.preferred_area),
          }
        : null,
      apartment: aptView,
      realtor,
      messages:
        kind === "invite_realtor" && realtor
          ? buildInviteMessages({ name: realtor.name, listings: realtor.liveListings })
          : kind === "contact_realtor" && aptView
          ? buildRealtorMessages({
              title: aptView.title,
              priceDisplay: aptView.price,
              moveDate: str(lead?.move_date),
              url: aptView.url,
              hasAccount: realtor?.claimed ?? false,
            })
          : null,
      suggested: (realtor?.messageCount ?? 0) > 0 ? "followup" : "first",
    };
  });

  const now = Date.now();
  const later = (v: TaskView) => !!v.dueAt && new Date(v.dueAt).getTime() > now;
  const notDone = views.filter((v) => !v.doneAt);
  return {
    open: notDone.filter((v) => !later(v)).reverse(),
    upcoming: notDone.filter(later).sort((a, b) => a.dueAt!.localeCompare(b.dueAt!)),
    done: views.filter((v) => v.doneAt).slice(0, 15),
    missingTable: false,
  };
}

export type LeadReminder = { id: string; title: string; dueAt: string | null; remindedAt: string | null };

/** Open reminders for a renter (all their requests), soonest first. */
export async function getCustomerReminders(customerId: string): Promise<LeadReminder[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  const { data: leads } = await supabase.from("leads").select("id").eq("customer_id", customerId);
  const leadIds = (leads ?? []).map((l) => String(l.id));
  if (!leadIds.length) return [];
  const { data } = await supabase
    .from("admin_tasks")
    .select("id, title, due_at, reminded_at")
    .eq("kind", "reminder")
    .is("done_at", null)
    .in("lead_id", leadIds)
    .order("due_at", { ascending: true });
  return ((data ?? []) as Row[]).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    dueAt: str(r.due_at),
    remindedAt: str(r.reminded_at),
  }));
}
