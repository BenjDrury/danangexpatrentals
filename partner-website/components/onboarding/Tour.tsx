"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { capture } from "@/lib/analytics";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { Button } from "@/components/ui";

type Props = {
  /** Names this walkthrough in analytics. */
  name: string;
  /** localStorage key that records this walkthrough as seen. */
  seenKey: string;
  openLabel: MessageKey;
  /** Only open by itself once this other walkthrough was seen on an earlier visit. */
  afterKey?: string;
  steps: readonly {
    /** Names this step in analytics. */
    id: string;
    title: MessageKey;
    body: MessageKey;
    vars?: Record<string, string | number>;
    visual?: ReactNode;
    /** Controls below the text, saved by onNext. */
    content?: ReactNode;
    /** Runs before moving on. Returns an error to stay on the step. */
    onNext?: () => Promise<string | undefined>;
    nextLabel?: MessageKey;
    /** The first time, skipping an earlier step still stops here once. */
    askOnSkip?: boolean;
  }[];
  onComplete: () => void;
};

/** Opens by itself on the first visit; its button reopens it any time. */
export function Tour({ name, seenKey, afterKey, openLabel, steps, onComplete }: Props) {
  const { t } = useLocale();
  const [step, setStep] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [skipped, setSkipped] = useState(false);
  const shownAt = useRef(0);
  const opened = useRef<"auto" | "button">("auto");

  const stepId = step == null ? null : steps[step].id;
  const total = steps.length;
  useEffect(() => {
    if (step == null || !stepId) return;
    shownAt.current = Date.now();
    capture("partner_tour_step_viewed", {
      tour: name,
      step: stepId,
      step_number: step + 1,
      total_steps: total,
      opened: opened.current,
    });
  }, [name, step, stepId, total]);

  /** How long a step was on screen shows whether it was read or clicked away. */
  function leave(from: number, action: "next" | "back" | "skip") {
    capture("partner_tour_step_left", {
      tour: name,
      step: steps[from].id,
      step_number: from + 1,
      total_steps: total,
      seconds: Math.round((Date.now() - shownAt.current) / 100) / 10,
      action,
    });
  }

  useEffect(() => {
    try {
      const { localStorage } = window;
      if (!localStorage.getItem(seenKey) && (!afterKey || localStorage.getItem(afterKey))) setStep(0);
    } catch {
      // Storage blocked: the button still works.
    }
  }, [seenKey, afterKey]);

  function skip(from: number) {
    setError(null);
    leave(from, "skip");
    let seen = false;
    try {
      seen = !!window.localStorage.getItem(seenKey);
    } catch {}
    const ask = steps.findIndex((s, i) => i > from && s.askOnSkip);
    if (seen || skipped || ask < 0) return close();
    setSkipped(true);
    setStep(ask);
  }

  function close() {
    setStep(null);
    setSkipped(false);
    try {
      window.localStorage.setItem(seenKey, "1");
    } catch {}
  }

  function next(from: number) {
    setError(null);
    const forward = () => {
      leave(from, "next");
      if (from < steps.length - 1) return setStep(from + 1);
      if (!skipped) onComplete();
      close();
    };
    const save = steps[from].onNext;
    if (!save) return forward();
    startSaving(async () => {
      const problem = await save();
      if (problem) setError(problem);
      else forward();
    });
  }

  const current = step == null ? null : steps[step];
  const last = step === steps.length - 1;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          opened.current = "button";
          setStep(0);
        }}
        className="text-sm font-semibold text-ocean hover:text-ocean-deep max-lg:min-h-11"
      >
        {t(openLabel)}
      </button>
      {current && step != null
        ? createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="tour-title">
              <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("tour.step", { n: step + 1, total: steps.length })}
                </p>
                {current.visual ? <div className="mb-4 mt-3">{current.visual}</div> : null}
                <div key={current.title} className={current.visual ? "min-h-[8.5rem] animate-fade-up" : undefined}>
                  <h2 id="tour-title" className="mt-2 font-display text-2xl font-semibold text-charcoal">
                    {t(current.title, current.vars)}
                  </h2>
                  <p className={`mt-3 text-sm leading-relaxed text-muted ${current.visual || current.content ? "" : "min-h-[6rem]"}`}>
                    {t(current.body, current.vars)}
                  </p>
                </div>
                {current.content ? <div className="mb-5 mt-4">{current.content}</div> : null}
                {error ? <p className="mb-3 text-sm text-coral-deep" role="alert">{error}</p> : null}
                <div className="mt-4 flex gap-1.5" aria-hidden>
                  {steps.map((s, i) => (
                    <span key={s.title} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-ocean" : "bg-sand"}`} />
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => skip(step)} className="text-sm font-medium text-muted hover:text-charcoal max-lg:min-h-11 max-lg:pr-4">
                    {t("tour.skip")}
                  </button>
                  <div className="flex gap-2">
                    {step > 0 ? (
                      <Button type="button" variant="secondary" size="sm" onClick={() => {
                        leave(step, "back");
                        setStep(step - 1);
                      }}>
                        {t("tour.back")}
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      loading={saving}
                      onClick={() => next(step)}
                    >
                      {t(current.nextLabel ?? (last ? "tour.done" : "tour.next"))}
                    </Button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
