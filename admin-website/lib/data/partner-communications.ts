import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type PartnerCommunication = {
  id: string;
  created_at: string;
  estate_company_id: string | null;
  phone: string | null;
  email: string | null;
  contact_name: string | null;
  channel: "email" | "whatsapp" | "zalo" | "phone" | "note";
  direction: "outbound" | "inbound" | "internal";
  source: "sent" | "opened" | "whatsapp_import";
  subject: string | null;
  body: string;
};

/** Latest first. Admin pages only. */
export async function getPartnerCommunications(): Promise<PartnerCommunication[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("partner_communications")
    .select("id, created_at, estate_company_id, phone, email, contact_name, channel, direction, source, subject, body")
    .order("created_at", { ascending: false })
    .limit(1000);
  return (data ?? []) as PartnerCommunication[];
}
