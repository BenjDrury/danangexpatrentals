"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { mailtoHref, whatsappHref } from "@/lib/contact-links";
import { timeAgo } from "@/lib/format";
import type { TaskView } from "@/lib/data/tasks";
import { NOT_RELEVANT } from "@/lib/task-types";
import { logOutgoingMessage } from "../comms-actions";
import { CompanyInvite } from "../partner-applications/CompanyInvite";
import { addTask, deleteTask, setTaskDone } from "./actions";
import { ChatButton } from "./ChatPanel";
import { setRealtorStatus } from "../inbox/actions";

export function AddTaskForm() {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="surface flex flex-wrap items-end gap-3 px-4 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await addTask({ title, dueAt: due || undefined });
          if (res.error) return setError(res.error);
          setError(null);
          setTitle("");
          setDue("");
        });
      }}
    >
      <label className="min-w-[14rem] flex-1 text-sm font-medium text-charcoal">
        New task
        <input className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Call the owner about the viewing" />
      </label>
      <label className="text-sm font-medium text-charcoal">
        Due
        <input className="field-input" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      </label>
      <button className="btn-primary" disabled={pending || !title.trim()}>
        Add
      </button>
      {error ? <p className="w-full text-sm text-coral">{error}</p> : null}
    </form>
  );
}

export function TaskCard({ task, compact = false }: { task: TaskView; compact?: boolean }) {
  const [variant, setVariant] = useState<"first" | "followup">(task.suggested);
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [followUpOn, setFollowUpOn] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const message = text ?? task.messages?.[variant] ?? "";
  const r = task.realtor;
  /** This message goes to the renter instead of a realtor. */
  const renter = task.kind === "update_renter" ? task.lead : null;
  const number = renter ? renter.whatsapp : r?.whatsapp;
  const wa = number && message ? whatsappHref(number, message) : null;
  const mail = renter?.email && message ? mailtoHref(renter.email, "Your apartment request in Da Nang", message) : null;
  const logSent = (channel: "whatsapp" | "email") =>
    void logOutgoingMessage({
      target: renter ? { leadId: renter.id } : { companyId: r?.id, phone: r?.whatsapp, name: r?.name },
      channel,
      source: "opened",
      subject: channel === "email" ? "Your apartment request in Da Nang" : undefined,
      body: message,
    });
  const done = !!task.doneAt;

  const toggleDone = (notRelevant = false) =>
    start(async () => {
      const res = await setTaskDone(task.id, !done, { notRelevant });
      setError(res.error ?? null);
      setFollowUpOn(res.followUpOn ?? null);
    });
  const fmtDay = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Ho_Chi_Minh" });

  if (compact) {
    return (
      <li className="flex items-center justify-between gap-3 text-sm text-muted">
        <span className="min-w-0 truncate">
          <span className="line-through">{task.title}</span>
          {task.autoClosed ? (
            <span className="ml-2 text-xs">
              {task.autoClosed === NOT_RELEVANT ? "Not relevant" : `Closed by itself: ${task.autoClosed}`}
            </span>
          ) : null}
        </span>
        <button className="shrink-0 text-xs text-ocean hover:underline" onClick={() => toggleDone()} disabled={pending}>
          Reopen
        </button>
      </li>
    );
  }

  return (
    <li className="surface px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-charcoal">{task.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {timeAgo(task.createdAt)}
            {task.dueAt
              ? ` · due ${new Date(task.dueAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "Asia/Ho_Chi_Minh",
                })}${task.followUpPending ? " (follow-up)" : ""}`
              : ""}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button className="btn-secondary !px-3 !py-1.5 !text-xs" onClick={() => toggleDone()} disabled={pending}>
            Mark done
          </button>
          {task.kind !== "custom" && task.kind !== "reminder" && !done ? (
            <button
              className="btn-secondary !px-3 !py-1.5 !text-xs"
              title="Drop this task without a follow-up"
              onClick={() => toggleDone(true)}
              disabled={pending}
            >
              Not relevant
            </button>
          ) : null}
          {task.kind === "custom" || task.kind === "reminder" ? (
            <button
              className="btn-secondary !px-3 !py-1.5 !text-xs"
              onClick={() => start(async () => setError((await deleteTask(task.id)).error ?? null))}
              disabled={pending}
            >
              Delete
            </button>
          ) : null}
        </div>
      </div>

      {task.onHold ? (
        <p className="mt-2 text-sm text-muted">On hold: send this realtor the message about the renter first.</p>
      ) : null}
      {task.notes ? <p className="mt-2 text-sm text-muted">{task.notes}</p> : null}
      {task.kind === "facebook_post" ? (
        <Link href="/facebook" className="mt-2 inline-block text-sm font-medium text-ocean hover:underline">
          Open the texts to copy
        </Link>
      ) : null}

      {task.lead ? (
        <p className="mt-2 text-sm text-muted">
          Renter:{" "}
          <a className="text-ocean hover:underline" href={`/leads/${task.lead.id}`}>
            {task.lead.email ?? task.lead.whatsapp ?? "open"}
          </a>
          {[task.lead.moveDate && `move ${task.lead.moveDate}`, task.lead.budget && `budget ${task.lead.budget}`, task.lead.area]
            .filter(Boolean)
            .map((s) => ` · ${s}`)
            .join("")}
        </p>
      ) : null}

      {task.apartment ? (
        <p className="mt-1 text-sm text-muted">
          Listing:{" "}
          <a className="text-ocean hover:underline" href={task.apartment.url} target="_blank" rel="noopener noreferrer">
            {task.apartment.title}
          </a>
          {task.apartment.price ? ` · ${task.apartment.price}` : ""}
        </p>
      ) : null}

      {r ? (
        <p className="mt-1 text-sm text-muted">
          Realtor: <span className="font-medium text-charcoal">{r.name}</span>
          {r.phone ? ` · ${r.phone}` : ""}
          {task.kind === "invite_realtor" || task.kind === "send_access" ? ` · ${r.liveListings} live listings` : ""}
          {r.claimed ? " · already signed in to Partner Studio" : ""}
          {" · "}
          {r.messageCount > 0
            ? `${r.messageCount} messages so far${r.repliedBefore ? ", they have replied" : ", no reply yet"}`
            : "never contacted"}
          {r.pageUrl ? (
            <>
              {" · "}
              <a className="text-ocean hover:underline" href={r.pageUrl} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </>
          ) : null}
        </p>
      ) : null}

      {(r && r.messageCount > 0) || task.lead ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {r && r.messageCount > 0 ? (
            <ChatButton who={{ companyId: r.id }} name={r.name} label={`Messages with realtor (${r.messageCount})`} />
          ) : null}
          {task.lead ? (
            <ChatButton who={{ leadId: task.lead.id }} name={task.lead.email ?? task.lead.whatsapp ?? "Renter"} label="Messages with renter" />
          ) : null}
        </div>
      ) : null}

      {task.stage === "give_up" && r && !done ? (
        <div className="mt-3 rounded-soft border border-line bg-sand/40 px-4 py-3">
          <p className="text-sm text-charcoal">
            No answer to your follow-up either. Marking {r.name} as lost closes all their open tasks
            {task.lead ? " and leaves a note for the renter's chat" : ""}. Or try once more below.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-danger"
              disabled={pending}
              onClick={() => start(async () => setError((await setRealtorStatus(r.id, "lost")).error ?? null))}
            >
              Mark realtor as lost
            </button>
            {task.lead ? (
              <a className="btn-secondary !px-3 !py-1.5 !text-xs" href={`/leads/${task.lead.id}`}>
                Tell the renter
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
      {task.messages && !done ? (
        <div className="mt-3 space-y-2">
          {task.kind === "follow_up" || renter ? null : (
            <div className="flex gap-1.5 text-xs">
              {(["first", "followup"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setVariant(v);
                    setText(null);
                  }}
                  className={`rounded-full border px-3 py-1 font-medium transition ${
                    variant === v ? "border-ocean bg-ocean/10 text-ocean" : "border-line text-muted hover:text-charcoal"
                  }`}
                >
                  {v === "first" ? "First message" : "Follow-up"}
                  {v === task.suggested ? " · suggested" : ""}
                </button>
              ))}
            </div>
          )}
          <textarea
            className="field-input min-h-[10rem] text-sm"
            value={message}
            onChange={(e) => setText(e.target.value)}
            aria-label={renter ? "Message to the renter" : "Message to the realtor"}
          />
          <div className="flex flex-wrap gap-2">
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                onClick={() => logSent("whatsapp")}
              >
                Open WhatsApp
              </a>
            ) : renter ? null : (
              <span className="text-sm text-muted">No WhatsApp number for this realtor. Copy the message and use Facebook.</span>
            )}
            {mail ? (
              <a href={mail} className={wa ? "btn-secondary" : "btn-primary"} onClick={() => logSent("email")}>
                Open email
              </a>
            ) : null}
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(message);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? "Copied" : "Copy message"}
            </button>
          </div>
        </div>
      ) : null}
      {r && !done && (task.kind === "send_access" || (task.kind === "invite_realtor" && !r.claimed)) ? (
        <div className="mt-4 border-t border-line pt-3">
          <p className="mb-2 text-xs text-muted">
            {task.kind === "send_access"
              ? "They asked for access. Create their login link and send the message to the same chat; this task then closes by itself."
              : "When they say yes, create their login link and send it to the same chat."}
          </p>
          <CompanyInvite companyId={r.id} number={r.whatsapp ? `+${r.whatsapp}` : ""} />
        </div>
      ) : null}
      {followUpOn ? (
        <p className="mt-2 text-sm text-muted" role="status">
          No reply yet, so this comes back for a follow-up on {fmtDay(followUpOn)}. Use Not relevant to drop it.
        </p>
      ) : null}
      {error ? <p className="mt-2 text-sm text-coral">{error}</p> : null}
    </li>
  );
}
