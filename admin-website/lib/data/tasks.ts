import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { apartmentSlugUrl } from "@/lib/apartment-slug";
import { buildFollowUpMessage, buildInviteMessages, buildRealtorMessages, buildRenterUpdateMessage } from "@/lib/outreach-messages";
import { normalizeWhatsApp } from "@/lib/whatsapp-account";
import { inviteFollowUpDueAt, inviteGiveUpDueAt, laterDate } from "@/lib/follow-up";
import { followUpState, loadCommStats } from "@/lib/data/company-follow-up";

export type TaskView = {
  id: string;
  createdAt: string;
  dueAt: string | null;
  doneAt: string | null;
  kind: "contact_realtor" | "invite_realtor" | "send_access" | "follow_up" | "update_renter" | "custom" | "reminder" | "facebook_post";
  /** Where the wait for the realtor stands (64-renter-follow-ups.sql). Account offers only use "give_up". */
  stage: "no_reply" | "replied" | "give_up" | null;
  title: string;
  notes: string | null;
  lead: { id: string; email: string | null; whatsapp: string | null; moveDate: string | null; budget: string | null; area: string | null } | null;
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
  /** Invite waiting for its follow-up (dueAt is then the follow-up date). */
  followUpPending: boolean;
  /** An account offer held back while a renter message to the same realtor is still to send. */
  onHold: boolean;
  /** Why the task closed by itself (63-task-tidy-up.sql); null when marked done by hand, NOT_RELEVANT when dropped. */
  autoClosed: string | null;
};

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);

/**
 * open: to do now (no due date, or due already). upcoming: due later, soonest first; they move to
 * open on their due date, the same moment the daily reminder email picks them up. Account offers wait
 * there too while the same realtor has a renter message to send, so nobody gets two messages at once.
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
    .select("id, created_at, kind, title, notes, lead_id, apartment_id, estate_company_id, due_at, done_at, auto_closed, stage")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) return { open: [], upcoming: [], done: [], missingTable: true };
  const tasks = (data ?? []) as Row[];

  const ids = (k: string) => [...new Set(tasks.map((t) => str(t[k])).filter((v): v is string => !!v))];
  const leadIds = ids("lead_id");
  const aptIds = ids("apartment_id");
  const companyIds = ids("estate_company_id");

  const [leads, apts, companies, commStats, companyListings] = await Promise.all([
    leadIds.length
      ? supabase.from("leads").select("id, customer_id, email, whatsapp, move_date, budget_range, preferred_area").in("id", leadIds)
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
    loadCommStats(supabase, companyIds),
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

  /** For "update_renter": the listings whose realtor we asked, by lead id. */
  const askedTitles = new Map<string, string[]>();
  await Promise.all(
    tasks
      .filter((t) => t.kind === "update_renter" && !t.done_at)
      .map(async (t) => {
        const customerId = str(leadMap.get(String(t.lead_id))?.customer_id);
        if (!customerId) return;
        const { data: asked } = await supabase.rpc("renter_asked_listings", { p_customer: customerId });
        askedTitles.set(String(t.lead_id), ((asked ?? []) as Row[]).map((r) => String(r.title ?? "Apartment")));
      }),
  );

  const renterMessageDue = new Set(
    tasks
      .filter((t) => !t.done_at)
      .filter((t) => t.kind === "contact_realtor" || (t.kind === "follow_up" && Date.parse(String(t.due_at)) <= Date.now()))
      .map((t) => str(t.estate_company_id)),
  );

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
      t.kind === "contact_realtor" || t.kind === "invite_realtor" || t.kind === "send_access" || t.kind === "follow_up" || t.kind === "update_renter" || t.kind === "reminder" || t.kind === "facebook_post"
        ? t.kind
        : "custom";
    const state = followUpState(kind, realtor?.claimed ?? false, stats);
    const giveUpAt = realtor ? inviteGiveUpDueAt(state) : null;
    const stage = kind === "follow_up" ? (str(t.stage) as TaskView["stage"]) : giveUpAt ? "give_up" : null;
    const nudge =
      kind === "follow_up" && aptView
        ? buildFollowUpMessage({ title: aptView.title, priceDisplay: aptView.price, url: aptView.url, replied: stage === "replied" })
        : null;
    const titles = kind === "update_renter" ? askedTitles.get(String(t.lead_id)) ?? [] : [];
    const update = titles.length ? buildRenterUpdateMessage({ titles }) : null;
    const followUpAt = realtor ? inviteFollowUpDueAt(state) : null;
    return {
      id: String(t.id),
      createdAt: String(t.created_at),
      dueAt: laterDate(str(t.due_at), followUpAt ?? giveUpAt),
      doneAt: str(t.done_at),
      kind,
      stage,
      title: giveUpAt && !t.done_at ? `No reply, mark as lost? ${realtor?.name}` : String(t.title),
      notes: str(t.notes),
      lead: lead
        ? {
            id: String(lead.id),
            email: str(lead.email),
            whatsapp: str(lead.whatsapp),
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
          : nudge
          ? { first: nudge, followup: nudge }
          : update
          ? { first: update, followup: update }
          : null,
      suggested: (stats?.outbound ?? 0) > 0 ? "followup" : "first",
      followUpPending: !!followUpAt,
      onHold: kind === "invite_realtor" && !!realtor && renterMessageDue.has(realtor.id),
      autoClosed: str(t.auto_closed),
    };
  });

  const now = Date.now();
  const later = (v: TaskView) => v.onHold || (!!v.dueAt && new Date(v.dueAt).getTime() > now);
  const notDone = views.filter((v) => !v.doneAt);
  // Oldest first within each group: people waiting for us come before account offers.
  const rank = (v: TaskView) =>
    v.kind === "send_access" || v.kind === "update_renter" ? 0 : v.kind === "follow_up" ? 1 : v.kind === "contact_realtor" ? 2 : v.kind === "invite_realtor" ? 4 : 3;
  const open = notDone.filter((v) => !later(v)).reverse().sort((a, b) => rank(a) - rank(b));
  return {
    open,
    upcoming: notDone.filter(later).sort((a, b) => (a.dueAt ?? "").localeCompare(b.dueAt ?? "")),
    done: views.filter((v) => v.doneAt),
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
