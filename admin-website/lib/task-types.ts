import type { TaskView } from "@/lib/data/tasks";

/** The filters on the Tasks page: who the message is for, and whether it opens or continues the chat. */
export const TASK_TYPES = [
  { key: "send-access", label: "Send login link", kind: "send_access", variant: null },
  { key: "lead-first", label: "Lead: first contact", kind: "contact_realtor", variant: "first" },
  { key: "lead-followup", label: "Lead: follow-up", kind: "contact_realtor", variant: "followup" },
  { key: "invite-first", label: "Invite: first contact", kind: "invite_realtor", variant: "first" },
  { key: "invite-followup", label: "Invite: follow-up", kind: "invite_realtor", variant: "followup" },
  { key: "reminder", label: "Reminders", kind: "reminder", variant: null },
  { key: "custom", label: "My tasks", kind: "custom", variant: null },
] as const satisfies readonly {
  key: string;
  label: string;
  kind: TaskView["kind"];
  variant: TaskView["suggested"] | null;
}[];

export type TaskType = (typeof TASK_TYPES)[number];

/**
 * Done tasks match on kind only: sending the first message already turns the suggestion into
 * "followup", so it no longer says which message the task was for.
 */
export function matchesTaskType(task: Pick<TaskView, "kind" | "suggested" | "doneAt">, type: TaskType): boolean {
  return task.kind === type.kind && (!type.variant || !!task.doneAt || task.suggested === type.variant);
}
