import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type StudioFeedback = {
  id: string;
  createdAt: string;
  doneAt: string | null;
  message: string;
  pagePath: string;
  locale: string | null;
  device: string | null;
  consoleLogs: string | null;
  company: { id: string; name: string } | null;
  personName: string | null;
};

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v ? v : null);

/** Newest first. null when it cannot be read, so the page never shows an error as "no feedback". */
export async function getStudioFeedback(): Promise<StudioFeedback[] | null> {
  if (!(await requireAdmin())) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studio_feedback")
    .select(
      "id, created_at, done_at, message, page_path, locale, user_agent, viewport, console_logs, estate_companies(id, name), profiles(display_name)",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error || !data) return null;
  return (data as unknown as Row[]).map((r) => {
    const company = r.estate_companies as Row | null;
    return {
      id: String(r.id),
      createdAt: String(r.created_at),
      doneAt: str(r.done_at),
      message: String(r.message),
      pagePath: String(r.page_path),
      locale: str(r.locale),
      device: [str(r.viewport), str(r.user_agent)].filter(Boolean).join(" · ") || null,
      consoleLogs: str(r.console_logs),
      company: company ? { id: String(company.id), name: String(company.name) } : null,
      personName: str((r.profiles as Row | null)?.display_name),
    };
  });
}
