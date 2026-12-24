"use client";

import { useActionState, useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { capture } from "@/lib/analytics";
import { usePick } from "@/components/useLang";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { AccountAfterRequest, CreateAccountBox } from "@/app/components/RenterAccount";
import { useSavedRequestDetails } from "@/app/hooks/useSavedRequestDetails";

const initialState: LeadState = { ok: false, error: "" };

const inputClass =
  "w-full rounded-quieter border border-line bg-foam px-4 py-3 text-charcoal placeholder:text-muted/60 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 transition";

type Props = {
  apartmentId: string;
  apartmentTitle: string;
  priceLabel: string;
  areaId?: string;
  areaName?: string;
  className?: string;
};

export function ApartmentInquiryButton({
  apartmentId,
  apartmentTitle,
  priceLabel,
  areaId,
  areaName,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const t = usePick();

  useEffect(() => {
    setMounted(true);
  }, []);

  const openOverlay = useCallback(() => {
    setOpen(true);
    capture("apartment_inquiry_clicked", {
      apartment_id: apartmentId,
      area_id: areaId ?? null,
      source: "apartment_detail",
    });
  }, [apartmentId, areaId]);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  return (
    <>
      <button type="button" onClick={openOverlay} className={className}>
        {t("Request (digital) viewing", "Đặt lịch xem nhà")}
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-charcoal/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={close}
          >
            <div
              className="max-h-[min(92dvh,40rem)] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-white px-5 py-4 sm:px-6">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-ocean">
                    {t("Request (digital) viewing", "Đặt lịch xem nhà")}
                  </p>
                  <h2
                    id={titleId}
                    className="mt-1 font-display text-lg font-semibold tracking-tight text-charcoal sm:text-xl"
                  >
                    {apartmentTitle}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {[areaName, priceLabel].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-2xl leading-none text-muted transition hover:bg-sand hover:text-charcoal"
                  aria-label={t("Close", "Đóng")}
                >
                  ×
                </button>
              </div>

              <div className="px-5 py-5 sm:px-6 sm:py-6">
                <InquiryForm
                  apartmentId={apartmentId}
                  areaId={areaId}
                  areaName={areaName}
                  onDone={close}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function InquiryForm({
  apartmentId,
  areaId,
  areaName,
  onDone,
}: {
  apartmentId: string;
  areaId?: string;
  areaName?: string;
  onDone: () => void;
}) {
  const t = usePick();
  const { saved, loaded, save } = useSavedRequestDetails();
  const [state, formAction, isPending] = useActionState(
    async (_: LeadState, formData: FormData) => {
      const result = await submitLead(formData);
      if (result.ok) {
        save(formData);
        capture("lead_submitted", {
          budget_range: null,
          length_of_stay: String(formData.get("length_of_stay") || "") || null,
          preferred_area: String(formData.get("preferred_area") || "") || null,
          has_move_date: !!formData.get("move_date"),
          has_email: true,
          has_whatsapp: !!String(formData.get("whatsapp") || "").trim(),
          has_apartment_id: true,
          has_area_id: !!formData.get("area_id"),
          wants_account: formData.get("create_account") === "on",
          source: "listing_inquiry_overlay",
        });
      } else {
        capture("lead_submit_failed", {
          error: result.error,
          source: "listing_inquiry_overlay",
        });
      }
      return result;
    },
    initialState
  );

  if (state.ok) {
    return (
      <div className="py-6 text-center">
        <p className="font-display text-xl font-semibold text-charcoal">
          {t("Thanks — we’ll be in touch within 24 hours.", "Cảm ơn bạn — chúng tôi sẽ liên hệ trong vòng 24 giờ.")}
        </p>
        <p className="mt-2 text-muted">
          {t("Watch for an email about this apartment.", "Hãy kiểm tra email để biết thông tin về căn hộ này.")}
        </p>
        <AccountAfterRequest account={state.account} />
        <button
          type="button"
          onClick={onDone}
          className="mt-6 inline-flex rounded-quieter border border-line px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-sand"
        >
          {t("Close", "Đóng")}
        </button>
      </div>
    );
  }

  return (
    <form key={loaded ? "saved" : "initial"} action={formAction} className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted">
        {t("Leave your email and we’ll confirm availability within 24 hours.", "Để lại email, chúng tôi sẽ xác nhận căn còn trống hay không trong vòng 24 giờ.")}
      </p>

      {state.ok === false && state.error ? (
        <p className="rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {state.error}
        </p>
      ) : null}

      <input type="hidden" name="apartment_id" value={apartmentId} />
      {areaId ? <input type="hidden" name="area_id" value={areaId} /> : null}
      {areaName ? (
        <input type="hidden" name="preferred_area" value={areaName} />
      ) : null}

      <div>
        <label htmlFor="inquiry_email" className="mb-1.5 block text-sm font-medium text-charcoal">
          {t("Your email", "Email của bạn")}
        </label>
        <input
          type="email"
          id="inquiry_email"
          name="email"
          required
          placeholder="you@example.com"
          className={inputClass}
          autoComplete="email"
          autoFocus
          defaultValue={saved.email}
        />
      </div>

      <div>
        <label htmlFor="inquiry_whatsapp" className="mb-1.5 block text-sm font-medium text-charcoal">
          WhatsApp <span className="font-normal text-muted">{t("(optional, faster reply)", "(không bắt buộc, phản hồi nhanh hơn)")}</span>
        </label>
        <input
          type="tel"
          id="inquiry_whatsapp"
          name="whatsapp"
          placeholder="+84 912 345 678"
          className={inputClass}
          autoComplete="tel"
          defaultValue={saved.whatsapp}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="inquiry_move_date" className="mb-1.5 block text-sm font-medium text-charcoal">
            {t("Move-in", "Ngày vào ở")} <span className="font-normal text-muted">{t("(optional)", "(không bắt buộc)")}</span>
          </label>
          <input
            type="text"
            id="inquiry_move_date"
            name="move_date"
            defaultValue={saved.move_date}
            placeholder={t("ASAP, next month…", "Càng sớm càng tốt, tháng sau…")}
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="inquiry_length_of_stay"
            className="mb-1.5 block text-sm font-medium text-charcoal"
          >
            {t("Stay", "Thời gian thuê")} <span className="font-normal text-muted">{t("(optional)", "(không bắt buộc)")}</span>
          </label>
          <input
            type="text"
            id="inquiry_length_of_stay"
            name="length_of_stay"
            defaultValue={saved.length_of_stay}
            placeholder={t("3 months, 1 year…", "3 tháng, 1 năm…")}
            className={inputClass}
          />
        </div>
      </div>

      <CreateAccountBox />

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
      >
        {isPending ? t("Sending…", "Đang gửi…") : t("Send request", "Gửi yêu cầu")}
      </button>
      <p className="text-center text-xs text-muted">{t("No spam. We or the agent for this home will use this to reply about it.", "Không gửi thư rác. Chúng tôi hoặc môi giới phụ trách sẽ dùng thông tin này để phản hồi về căn nhà.")}</p>
    </form>
  );
}
