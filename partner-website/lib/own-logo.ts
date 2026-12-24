/** Same rule as photo_url in the public_realtors view: only a picture uploaded to the company's own folder. */
export function isOwnLogo(estateCompanyId: string, url: string | null | undefined): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return Boolean(base && url?.startsWith(`${base}/storage/v1/object/public/apartments/${estateCompanyId}/logo-`));
}

/** The other half of that rule: the picture our import copied from the company's own Facebook. */
export function isFacebookLogo(facebookId: string | null | undefined, url: string | null | undefined): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return Boolean(base && facebookId && url === `${base}/storage/v1/object/public/apartments/scraped/authors/${facebookId}.jpg`);
}
