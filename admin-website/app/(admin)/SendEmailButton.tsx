"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { generateLeadEmailWithAi, sendLeadEmail } from "./leads/actions";

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity=".25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Sparkle() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zM19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15z" />
    </svg>
  );
}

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
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState(false);
  const sent = status?.ok === true;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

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
      setStatus(
        res.ok ? { ok: true, msg: "Email sent and added to the timeline." } : { ok: false, msg: res.error ?? "Failed to send." }
      );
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

      {open && mounted
        ? createPortal(
        <div
          className="fixed inset-x-0 top-0 z-[100] flex h-[100dvh] items-center justify-center bg-charcoal/60 px-3 pb-6 pt-3 backdrop-blur-sm sm:px-8 sm:pb-10 sm:pt-6"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Email preview"
        >
          <div
            className="flex h-full max-h-[1000px] w-full max-w-[1400px] flex-col overflow-hidden rounded-2xl bg-foam shadow-2xl ring-1 ring-line"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b border-line bg-white px-5 py-3.5">
              <h2 className="font-display text-lg text-charcoal">New email</h2>
              <div className="ml-auto mr-3 inline-flex rounded-full border border-line bg-foam p-0.5 text-xs font-medium">
                {(["Desktop", "Mobile"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setMobile(v === "Mobile")}
                    className={`rounded-full px-3 py-1 transition ${(v === "Mobile") === mobile ? "bg-ocean text-white" : "text-muted hover:text-charcoal"}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-muted transition hover:bg-sand hover:text-charcoal"
                aria-label="Close"
              >
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </header>

            <div className="divide-y divide-line border-b border-line bg-white text-sm">
              <div className="flex items-center gap-3 px-5 py-2.5">
                <span className="w-14 shrink-0 text-muted">From</span>
                <span className="text-charcoal">Benji · Da Nang Expat Rentals</span>
              </div>
              <div className="flex items-center gap-3 px-5 py-2.5">
                <span className="w-14 shrink-0 text-muted">To</span>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-charcoal">{email}</span>
              </div>
              <div className="flex items-center gap-3 px-5 py-1.5">
                <label htmlFor="email-subject" className="w-14 shrink-0 text-muted">Subject</label>
                <input
                  id="email-subject"
                  value={subject}
                  autoComplete="off"
                  data-lpignore="true"
                  data-1p-ignore
                  data-form-type="other"
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-transparent py-1.5 font-medium text-charcoal outline-none"
                />
              </div>
            </div>

            {aiNote ? (
              <div className="flex items-start gap-2 border-b border-ocean/15 bg-ocean/5 px-5 py-2 text-xs text-ocean-deep">
                <Sparkle />
                <span className="leading-4">{aiNote}</span>
              </div>
            ) : null}

            <div className="relative min-h-0 flex-1 bg-sand">
              <iframe
                title="Email preview"
                srcDoc={html}
                className={`mx-auto h-full border-0 bg-white transition-all duration-200 ${mobile ? "w-[390px] max-w-full shadow-lg" : "w-full"}`}
              />
              {aiPending ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-foam/85 text-sm text-ocean-deep backdrop-blur-[2px]">
                  <Spinner />
                  Picking listings and writing the email…
                </div>
              ) : null}
            </div>

            <footer className="flex flex-wrap items-center gap-3 border-t border-line bg-white px-5 py-3.5">
              {leadId ? (
                <button
                  type="button"
                  onClick={generate}
                  disabled={aiPending || pending || sent}
                  className="btn-secondary gap-2"
                >
                  <Sparkle />
                  {aiNote ? "Regenerate with AI" : "Write with AI"}
                </button>
              ) : null}
              <div className="ml-auto flex items-center gap-3">
                {status ? (
                  <span className={`max-w-xs text-sm ${status.ok ? "text-palm" : "text-coral-deep"}`}>
                    {status.ok ? "✓ " : ""}
                    {status.msg}
                  </span>
                ) : null}
                <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
                  {sent ? "Done" : "Cancel"}
                </button>
                {!sent ? (
                  <button type="button" onClick={send} disabled={pending || aiPending} className="btn-primary gap-2">
                    {pending ? <Spinner /> : null}
                    {pending ? "Sending…" : "Send email"}
                  </button>
                ) : null}
              </div>
            </footer>
          </div>
        </div>,
        document.body
      )
        : null}
    </>
  );
}
