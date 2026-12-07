import { createClient } from "@/lib/supabase/server";

export type EstateCompany = {
  id: string;
  name: string;
  pageUrl: string | null;
  logoUrl: string | null;
  contactPhone: string | null;
  contactWhatsapp: string | null;
  contactEmail: string | null;
};

function emptyToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

function mapCompany(data: Record<string, unknown>): EstateCompany {
  return {
    id: data.id as string,
    name: (data.name as string) ?? "",
    pageUrl: (data.page_url as string | null) ?? null,
    logoUrl: (data.logo_url as string | null) ?? null,
    contactPhone: (data.contact_phone as string | null) ?? null,
    contactWhatsapp: (data.contact_whatsapp as string | null) ?? null,
    contactEmail: (data.contact_email as string | null) ?? null,
  };
}

const COMPANY_SELECT =
  "id, name, page_url, logo_url, contact_phone, contact_whatsapp, contact_email";

export async function getEstateCompany(
  estateCompanyId: string,
): Promise<EstateCompany | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("estate_companies")
    .select(COMPANY_SELECT)
    .eq("id", estateCompanyId)
    .maybeSingle();

  if (error || !data) return null;
  return mapCompany(data as Record<string, unknown>);
}

export async function updateEstateCompany(
  estateCompanyId: string,
  input: {
    name: string;
    contactPhone?: string;
    contactWhatsapp?: string;
    contactEmail?: string;
    logoUrl?: string;
  },
): Promise<{ error?: string; company?: EstateCompany }> {
  const name = input.name.trim();
  if (!name) return { error: "Company name is required." };
  if (name.length > 120) return { error: "Company name is too long." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("estate_companies")
    .update({
      name,
      contact_phone: emptyToNull(input.contactPhone),
      contact_whatsapp: emptyToNull(input.contactWhatsapp),
      contact_email: emptyToNull(input.contactEmail),
      logo_url: emptyToNull(input.logoUrl),
      updated_at: new Date().toISOString(),
    })
    .eq("id", estateCompanyId)
    .select(COMPANY_SELECT)
    .maybeSingle();

  if (error) return { error: error.message };
  if (!data) return { error: "Could not update company." };

  return { company: mapCompany(data as Record<string, unknown>) };
}

/** Kept separate so Settings still loads if the columns are not there yet. */
export async function getCompanyVisibility(
  estateCompanyId: string,
): Promise<{ claimed: boolean; showOnSite: boolean } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("estate_companies")
    .select("claimed_at, show_on_site")
    .eq("id", estateCompanyId)
    .maybeSingle();
  if (error || !data) return null;
  return { claimed: Boolean(data.claimed_at), showOnSite: Boolean(data.show_on_site) };
}

export async function setCompanyShowOnSite(
  estateCompanyId: string,
  showOnSite: boolean,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("estate_companies")
    .update({ show_on_site: showOnSite })
    .eq("id", estateCompanyId);
  return error ? { error: error.message } : {};
}

/** Whose profile the company follows. `undefined` while the column is not there yet. */
export async function getCompanyProfileSource(
  estateCompanyId: string,
): Promise<string | null | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("estate_companies")
    .select("profile_user_id")
    .eq("id", estateCompanyId)
    .maybeSingle();
  if (error || !data) return undefined;
  return (data.profile_user_id as string | null) ?? null;
}

/** Copies the filled-in profile fields to the company. Blank ones keep what the company has. */
export async function useProfileAsCompany(
  estateCompanyId: string,
  userId: string,
  profile: {
    display_name: string | null;
    avatar_url: string | null;
    phone: string | null;
    whatsapp: string | null;
    contact_email: string | null;
  },
): Promise<{ error?: string }> {
  const filled = Object.entries({
    name: profile.display_name,
    logo_url: profile.avatar_url,
    contact_phone: profile.phone,
    contact_whatsapp: profile.whatsapp,
    contact_email: profile.contact_email,
  }).flatMap(([key, value]) => (value?.trim() ? [[key, value.trim()]] : []));

  const supabase = await createClient();
  const { error } = await supabase
    .from("estate_companies")
    .update({
      ...Object.fromEntries(filled),
      profile_user_id: userId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", estateCompanyId);
  return error ? { error: error.message } : {};
}

/** Stops following a profile. Pass a user id to only stop following that person. */
export async function stopUsingProfileAsCompany(
  estateCompanyId: string,
  userId?: string,
): Promise<void> {
  const supabase = await createClient();
  const query = supabase
    .from("estate_companies")
    .update({ profile_user_id: null })
    .eq("id", estateCompanyId);
  await (userId ? query.eq("profile_user_id", userId) : query);
}
