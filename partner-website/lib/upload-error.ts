/** Why storage refused a picture (limits: supabase/91-limits.sql), as the key of a text for the realtor. */
export function uploadErrorKey(message: string | undefined) {
  if (/maximum allowed size|too large/i.test(message ?? "")) return "upload.error.big" as const;
  if (/mime type/i.test(message ?? "")) return "upload.error.type" as const;
  if (/row-level security/i.test(message ?? "")) return "upload.error.full" as const;
  return "upload.error.failed" as const;
}
