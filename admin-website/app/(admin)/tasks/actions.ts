"use server";

import { revalidatePath } from "next/cache";
import { followUpState, loadCommStats } from "@/lib/data/company-follow-up";
import { getChatWith, type ChatWith, type InboxMessage } from "@/lib/data/inbox";
import { inviteFollowUpDueAt } from "@/lib/follow-up";
import { requireAdmin } from "@/lib/auth";
import { NOT_RELEVANT } from "@/lib/task-types";
import { createClient } from "@/lib/supabase/server";

/**
 * Mark a task done or reopen it. An invite that has only had its first message (no reply yet) is
 * not closed: it waits for its follow-up instead, unless it is `notRelevant`, which drops any task for good.
 */
export async function setTaskDone(
  id: string,
  done: boolean,
  opts?: { notRelevant?: boolean },
): Promise<{ ok?: true; error?: string; followUpOn?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const supabase = await createClient();
  if (done && !opts?.notRelevant) {
    const followUpOn = await pendingInviteFollowUp(supabase, id);
    if (followUpOn) {
      const { error } = await supabase.from("admin_tasks").update({ done_at: null, auto_closed: null }).eq("id", id);
      if (error) return { error: error.message };
      revalidatePath("/tasks");
      revalidatePath("/inbox");
      return { ok: true, followUpOn };
    }
  }
  const { error } = await supabase
    .from("admin_tasks")
    .update({ done_at: done ? new Date().toISOString() : null, auto_closed: done && opts?.notRelevant ? NOT_RELEVANT : null })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/inbox");
  return { ok: true };
}

export async function addTask(input: {
  title: string;
  notes?: string;
  dueAt?: string;
  /** Ties the task to a lead: it becomes a reminder, emailed when due. */
  leadId?: string;
}): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const title = input.title.trim();
  if (!title) return { error: "Write what needs doing." };
  const due = input.dueAt ? new Date(input.dueAt) : null;
  if (input.leadId && !due) return { error: "Pick a date for the reminder." };
  const supabase = await createClient();
  const { error } = await supabase.from("admin_tasks").insert({
    kind: input.leadId || due ? "reminder" : "custom",
    lead_id: input.leadId || null,
    title,
    notes: input.notes?.trim() || null,
    due_at: due && !Number.isNaN(due.getTime()) ? due.toISOString() : null,
  });
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/inbox");
  return { ok: true };
}

export async function deleteTask(id: string): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const supabase = await createClient();
  // Automatic realtor tasks are kept (mark them done instead).
  const { error } = await supabase
    .from("admin_tasks")
    .delete()
    .eq("id", id)
    .not("kind", "in", "(contact_realtor,invite_realtor,send_access,follow_up,update_renter)");
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/inbox");
  return { ok: true };
}

async function pendingInviteFollowUp(supabase: Awaited<ReturnType<typeof createClient>>, taskId: string) {
  const { data: task } = await supabase.from("admin_tasks").select("kind, estate_company_id").eq("id", taskId).maybeSingle();
  if (task?.kind !== "invite_realtor" || !task.estate_company_id) return null;
  const companyId = String(task.estate_company_id);
  const [{ data: co }, stats] = await Promise.all([
    supabase.from("estate_companies").select("claimed_at, profile_user_id").eq("id", companyId).maybeSingle(),
    loadCommStats(supabase, [companyId]),
  ]);
  const claimed = !!(co?.claimed_at || co?.profile_user_id);
  return inviteFollowUpDueAt(followUpState("invite_realtor", claimed, stats.get(companyId)));
}

/** The logged chat with a task's realtor or renter, for the panel on the task. */
export async function loadChat(who: ChatWith): Promise<{ messages: InboxMessage[]; key: string | null; error?: string }> {
  if (!(await requireAdmin())) return { messages: [], key: null, error: "You are signed out. Sign in again to see the messages." };
  try {
    const chat = await getChatWith(who);
    return { messages: chat?.messages ?? [], key: chat?.key ?? null };
  } catch {
    return { messages: [], key: null, error: "Could not load the messages. Close this and try again." };
  }
}
