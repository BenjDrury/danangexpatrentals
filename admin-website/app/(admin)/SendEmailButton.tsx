"use client";

import { useState, useTransition } from "react";
import { generateLeadEmailWithAi, sendLeadEmail } from "./leads/actions";

export function SendEmailButton({
  email,
  subject: initialSubject,
  text,
  html: initialHtml,
  leadId,
  buttonClassName,
}: {
  email: string;
  subject: string;
  text: string;
  html: string;
  /** When set, shows a manual "Write with AI" button for this lead. */
  leadId?: string;
  buttonClassName: string;
}) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(initialSubject);
  const [bodyText, setBodyText] = useState(text);
  const [html, setHtml] = useState(initialHtml);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiPending, startAi] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pending, start] = useTransition();

  function generate() {
    if (!leadId) return;
    setStatus(null);
    startAi(async () => {
      const r = await generateLeadEmailWithAi(leadId);
      if (r.error !== undefined) {
        setStatus({ ok: false, msg: r.error });
        return;
      }
      setSubject(r.subject);
      setBodyText(r.text);
      setHtml(r.html);
      setAiNote(r.summary);
    });
  }

  function send() {
    start(async () => {
      const res = await sendLeadEmail({ leadId, to: email, subject, text: bodyText, html });
      setStatus(res.ok ? { ok: true, msg: "Sent." } : { ok: false, msg: res.error ?? "Failed." });
    });
  }

  return (
    <>
      <button
        type="button"
        className={buttonClassName}
        title="Preview and send email"
        aria-label="Preview and send email"
        onClick={() => {
          setStatus(null);
          setOpen(true);
        }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-2 border-b border-line p-4 text-sm">
              <div className="text-muted">To: <span className="text-charcoal">{email}</span></div>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded border border-line px-3 py-2 text-charcoal"
                aria-label="Subject"
              />
            </div>
            {aiNote ? <div className="border-b border-line bg-ocean/5 px-4 py-2 text-xs text-muted">{aiNote}</div> : null}
            <iframe title="Email preview" srcDoc={html} className="min-h-[420px] w-full flex-1 bg-white" />
            <div className="flex items-center justify-end gap-3 border-t border-line p-4 text-sm">
              {status ? <span className={status.ok ? "text-green-700" : "text-red-600"}>{status.msg}</span> : null}
              {leadId ? (
                <button type="button" onClick={generate} disabled={aiPending || pending} className="mr-auto rounded border border-ocean/40 px-4 py-2 font-medium text-ocean disabled:opacity-50">
                  {aiPending ? "Writing…" : aiNote ? "Regenerate with AI" : "Write with AI"}
                </button>
              ) : null}
              <button type="button" onClick={() => setOpen(false)} className="rounded border border-line px-4 py-2 text-charcoal">
                Close
              </button>
              <button
                type="button"
                onClick={send}
                disabled={pending || status?.ok === true}
                className="rounded bg-ocean px-4 py-2 font-medium text-white disabled:opacity-50"
              >
                {pending ? "Sending…" : "Send email"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
