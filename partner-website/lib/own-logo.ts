/** Same rule as photo_url in the public_realtors view: only a picture uploaded to the company's own folder. */
export function isOwnLogo(estateCompanyId: string, url: string | null | undefined): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return Boolean(base && url?.startsWith(`${base}/storage/v1/object/public/apartments/${estateCompanyId}/logo-`));
}

/** Storage path of a picture our Facebook import copied. Renters only see it once the realtor confirms it. */
export function facebookPicturePath(url: string | null | undefined): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const prefix = `${base}/storage/v1/object/public/apartments/`;
  if (!base || !url?.startsWith(prefix)) return null;
  const path = url.slice(prefix.length).split("?")[0];
  return /^scraped\/authors\/[\w-]+\.(jpe?g|png|webp)$/i.test(path) ? path : null;
}
