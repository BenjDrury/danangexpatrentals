import { requireAdmin } from "@/lib/auth";
import { createClient, getServiceRoleClient } from "@/lib/supabase/server";
import { displayLogin, isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

export type PartnerPerson = {
  id: string;
  name: string | null;
  login: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
};

export type PartnerCompany = {
  id: string;
  name: string;
  pageUrl: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  notes: string | null;
  people: PartnerPerson[];
};

/** Every company with its contact details and Partner Studio accounts. Admin pages only. */
export async function getPartnerDirectory(): Promise<PartnerCompany[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  // Profiles and login emails are not readable with the admin's own session (own-row RLS).
  const service = getServiceRoleClient();

  const [{ data: companies }, profilesRes, usersRes, notesRes] = await Promise.all([
    supabase
      .from("estate_companies")
      .select("id, name, page_url, contact_phone, contact_whatsapp, contact_email")
      .order("name")
      .limit(1000),
    service
      ? service
          .from("profiles")
          .select("id, estate_company_id, display_name, phone, whatsapp, contact_email")
          .eq("role", "partner")
      : Promise.resolve({ data: [] }),
    service ? service.auth.admin.listUsers({ page: 1, perPage: 1000 }) : Promise.resolve(null),
    // Our own notes: closed to signed-in users, because a partner can read their company's row.
    service
      ? service.from("estate_companies").select("id, notes").not("notes", "is", null)
      : Promise.resolve({ data: [] }),
  ]);

  const logins = new Map<string, string>();
  for (const u of usersRes?.data?.users ?? []) if (u.email) logins.set(u.id, u.email);

  const notes = new Map((notesRes.data ?? []).map((n) => [String(n.id), n.notes as string]));

  const people = new Map<string, PartnerPerson[]>();
  for (const p of profilesRes.data ?? []) {
    const key = String(p.estate_company_id ?? "");
    const login = logins.get(String(p.id));
    const viaWhatsApp = login ? isWhatsAppLoginEmail(login) : false;
    people.set(key, [
      ...(people.get(key) ?? []),
      {
        id: String(p.id),
        name: (p.display_name as string | null) ?? null,
        login: login ? displayLogin(login) : null,
        email: (p.contact_email as string | null) || (login && !viaWhatsApp ? login : null),
        phone: (p.phone as string | null) ?? null,
        whatsapp: (p.whatsapp as string | null) || (login && viaWhatsApp ? displayLogin(login) : null),
      },
    ]);
  }

  return (companies ?? []).map((c) => ({
    id: String(c.id),
    name: String(c.name),
    pageUrl: (c.page_url as string | null) ?? null,
    phone: (c.contact_phone as string | null) ?? null,
    whatsapp: (c.contact_whatsapp as string | null) ?? null,
    email: (c.contact_email as string | null) ?? null,
    notes: notes.get(String(c.id)) ?? null,
    people: people.get(String(c.id)) ?? [],
  }));
}
