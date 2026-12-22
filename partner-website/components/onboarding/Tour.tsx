"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { Button } from "@/components/ui";

type Props = {
  /** localStorage key that records this walkthrough as seen. */
  seenKey: string;
  openLabel: MessageKey;
  /** Only open by itself once this other walkthrough was seen on an earlier visit. */
  afterKey?: string;
  steps: readonly {
    title: MessageKey;
    body: MessageKey;
    vars?: Record<string, string | number>;
    visual?: ReactNode;
  }[];
  onComplete: () => void;
};

/** Opens by itself on the first visit; its button reopens it any time. */
export function Tour({ seenKey, afterKey, openLabel, steps, onComplete }: Props) {
  const { t } = useLocale();
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    try {
      const { localStorage } = window;
      if (!localStorage.getItem(seenKey) && (!afterKey || localStorage.getItem(afterKey))) setStep(0);
    } catch {
      // Storage blocked: the button still works.
    }
  }, [seenKey, afterKey]);

  function close() {
    setStep(null);
    try {
      window.localStorage.setItem(seenKey, "1");
    } catch {}
  }

  const current = step == null ? null : steps[step];
  const last = step === steps.length - 1;

  return (
    <>
      <button
        type="button"
        onClick={() => setStep(0)}
        className="text-sm font-semibold text-ocean hover:text-ocean-deep"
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
                  <p className={`mt-3 text-sm leading-relaxed text-muted ${current.visual ? "" : "min-h-[6rem]"}`}>
                    {t(current.body, current.vars)}
                  </p>
                </div>
                <div className="mt-2 flex gap-1.5" aria-hidden>
                  {steps.map((s, i) => (
                    <span key={s.title} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-ocean" : "bg-sand"}`} />
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <button type="button" onClick={close} className="text-sm font-medium text-muted hover:text-charcoal">
                    {t("tour.skip")}
                  </button>
                  <div className="flex gap-2">
                    {step > 0 ? (
                      <Button type="button" variant="secondary" size="sm" onClick={() => setStep(step - 1)}>
                        {t("tour.back")}
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (!last) return setStep(step + 1);
                        onComplete();
                        close();
                      }}
                    >
                      {last ? t("tour.done") : t("tour.next")}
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
