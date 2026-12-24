/** Same rule as photo_url in the public_realtors view: only a picture uploaded to the company's own folder. */
export function isOwnLogo(estateCompanyId: string, url: string | null | undefined): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return Boolean(base && url?.startsWith(`${base}/storage/v1/object/public/apartments/${estateCompanyId}/logo-`));
}
