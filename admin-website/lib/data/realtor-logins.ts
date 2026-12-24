import { requireAdmin } from "@/lib/auth";
import { getServiceRoleClient } from "@/lib/supabase/server";

export type RealtorLogins = {
  /** Partner Studio accounts, without our own test companies. */
  accounts: number;
  /** Of those, how many have logged in at least once. */
  signedIn: number;
};

/** Our own test companies all have "test" as a word in their name. */
const TEST_COMPANY = /\btest\b/i;

/** How many realtors have logged in to Partner Studio so far. Admin pages only. */
export async function getRealtorLogins(): Promise<RealtorLogins | null> {
  if (!(await requireAdmin())) return null;
  // Login times live in auth.users, which only the service role can read.
  const service = getServiceRoleClient();
  if (!service) return null;

  // Two foreign keys link these tables, so the join has to name the one it means.
  const [profiles, users] = await Promise.all([
    service.from("profiles").select("id, estate_companies!profiles_estate_company_id_fkey(name)").eq("role", "partner"),
    service.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);
  if (profiles.error || users.error) return null;

  const signedIn = new Set(users.data.users.filter((u) => u.last_sign_in_at).map((u) => u.id));
  const realtors = profiles.data.filter((p) => {
    const company = p.estate_companies as unknown as { name: string | null } | null;
    return !TEST_COMPANY.test(company?.name ?? "");
  });
  return {
    accounts: realtors.length,
    signedIn: realtors.filter((p) => signedIn.has(String(p.id))).length,
  };
}
