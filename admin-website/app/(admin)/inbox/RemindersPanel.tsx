"use client";

import { useState, useTransition } from "react";
import type { LeadReminder } from "@/lib/data/tasks";
import { addTask, deleteTask, setTaskDone } from "../tasks/actions";

function fmt(iso: string | null) {
  if (!iso) return "no date";
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** Dated reminders for this renter. Each one is emailed to the admin on its day (see /api/cron/reminders). */
export function RemindersPanel({ leadId, items }: { leadId: string; items: LeadReminder[] }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-3">
      {items.length ? (
        <ul className="space-y-2">
          {items.map((r) => {
            const overdue = !!r.dueAt && r.dueAt.slice(0, 10) <= today;
            return (
              <li
                key={r.id}
                className={`rounded-quieter border px-3 py-2 text-xs ${overdue ? "border-amber-300 bg-amber-50" : "border-line/70 bg-white"}`}
              >
                <p className="text-charcoal">{r.title}</p>
                <div className="mt-1 flex items-center justify-between gap-2 text-muted">
                  <span>
                    {fmt(r.dueAt)}
                    {r.remindedAt ? " · emailed" : ""}
                  </span>
                  <span className="flex gap-2">
                    <button
                      className="text-ocean hover:underline"
                      disabled={pending}
                      onClick={() => start(async () => setError((await setTaskDone(r.id, true)).error ?? null))}
                    >
                      Done
                    </button>
                    <button
                      className="hover:text-coral"
                      disabled={pending}
                      onClick={() => start(async () => setError((await deleteTask(r.id)).error ?? null))}
                    >
                      Delete
                    </button>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const res = await addTask({ title, dueAt: due, leadId });
            if (res.error) return setError(res.error);
            setError(null);
            setTitle("");
            setDue("");
          });
        }}
      >
        <input
          className="field-input !text-xs"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Ask if they still want a viewing"
        />
        <div className="flex gap-2">
          <input className="field-input !text-xs" type="date" min={today} value={due} onChange={(e) => setDue(e.target.value)} />
          <button className="btn-secondary !px-3 !py-1.5 !text-xs" disabled={pending || !title.trim() || !due}>
            Add
          </button>
        </div>
        <p className="text-[11px] text-muted">You get an email on the day.</p>
        {error ? <p className="text-xs text-coral">{error}</p> : null}
      </form>
    </div>
  );
}
