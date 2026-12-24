import { createClient } from "@/lib/supabase/client";

/** Formats every browser can show. iPhones convert their photos to JPEG when HEIC is not listed. */
export const LOGO_ACCEPT = "image/jpeg,image/png,image/webp";

/** Uploads to the company's own folder; the public site only shows pictures from there. */
export async function uploadCompanyLogo(companyId: string, file: File): Promise<{ url?: string; error?: string }> {
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${companyId}/logo-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("apartments").upload(path, file, {
    upsert: true,
    contentType: file.type || "image/jpeg",
  });
  if (error) return { error: error.message };
  return { url: supabase.storage.from("apartments").getPublicUrl(path).data.publicUrl };
}
