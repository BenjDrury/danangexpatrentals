"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function setTaskDone(id: string, done: boolean): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("admin_tasks")
    .update({ done_at: done ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  return { ok: true };
}

export async function addTask(input: {
  title: string;
  notes?: string;
  dueAt?: string;
}): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const title = input.title.trim();
  if (!title) return { error: "Write what needs doing." };
  const due = input.dueAt ? new Date(input.dueAt) : null;
  const supabase = await createClient();
  const { error } = await supabase.from("admin_tasks").insert({
    kind: "custom",
    title,
    notes: input.notes?.trim() || null,
    due_at: due && !Number.isNaN(due.getTime()) ? due.toISOString() : null,
  });
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  return { ok: true };
}

export async function deleteTask(id: string): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const supabase = await createClient();
  // Automatic realtor tasks are kept (mark them done instead).
  const { error } = await supabase.from("admin_tasks").delete().eq("id", id).eq("kind", "custom");
  if (error) return { error: error.message };
  revalidatePath("/tasks");
  return { ok: true };
}
