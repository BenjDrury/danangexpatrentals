import type { TaskView } from "@/lib/data/tasks";

/** Stored in admin_tasks.auto_closed when you drop a task by hand instead of finishing it. */
export const NOT_RELEVANT = "not relevant";

/** The filters on the Tasks page: who the message is for, and whether it opens or continues the chat. */
export const TASK_TYPES = [
  { key: "send-access", label: "Send login link", kind: "send_access", variant: null },
  { key: "update-renter", label: "Update a renter", kind: "update_renter", variant: null },
  { key: "waiting", label: "Waiting on a realtor", kind: "follow_up", variant: null },
  { key: "lead-first", label: "Renter wants a listing: first message", kind: "contact_realtor", variant: "first" },
  { key: "lead-followup", label: "Renter wants a listing: follow-up", kind: "contact_realtor", variant: "followup" },
  { key: "invite-first", label: "Offer an account: first message", kind: "invite_realtor", variant: "first" },
  { key: "invite-followup", label: "Offer an account: follow-up", kind: "invite_realtor", variant: "followup" },
  { key: "facebook", label: "Post on Facebook", kind: "facebook_post", variant: null },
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
