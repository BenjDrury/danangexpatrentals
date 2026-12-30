"use client";

import { useActionState, useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { addCameFrom } from "@/lib/came-from";
import { capture } from "@/lib/analytics";
import { usePick } from "@/components/useLang";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { TOO_MANY } from "@/lib/form-limit-text";
import { AccountAfterRequest, CreateAccountBox } from "@/app/components/RenterAccount";
import { checkRequestContact } from "@/lib/request-contact";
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
  /** Where the button is, for analytics. */
  source?: string;
};

export function ApartmentInquiryButton({
  apartmentId,
  apartmentTitle,
  priceLabel,
  areaId,
  areaName,
  className,
  source = "apartment_detail",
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
      source,
    });
  }, [apartmentId, areaId, source]);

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
        {t("Ask if it’s available", "Hỏi căn này còn trống không")}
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
                    {t("Ask if it’s available", "Hỏi căn này còn trống không")}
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
  const [problem, setProblem] = useState<{ en: string; vi: string } | null>(null);
  const [state, formAction, isPending] = useActionState(
    async (_: LeadState, formData: FormData) => {
      addCameFrom(formData);
      const result = await submitLead(formData);
      if (result.ok) {
        save(formData);
        capture("lead_submitted", {
          budget_range: null,
          length_of_stay: String(formData.get("length_of_stay") || "") || null,
          preferred_area: String(formData.get("preferred_area") || "") || null,
          has_move_date: !!formData.get("move_date"),
          has_email: !!String(formData.get("email") || "").trim(),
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

  /** Checked before sending: React empties the form after every send, also when the server says no. */
  function checkFirst(e: FormEvent<HTMLFormElement>) {
    const contact = checkRequestContact(new FormData(e.currentTarget));
    setProblem(contact.ok ? null : contact.error);
    if (!contact.ok) {
      e.preventDefault();
      capture("lead_submit_failed", { error: contact.error.en, source: "listing_inquiry_overlay" });
    }
  }

  if (state.ok) {
    return (
      <div className="py-6 text-center">
        <p className="font-display text-xl font-semibold text-charcoal">
          {state.replyBy === "whatsapp"
            ? t("Thanks. We have your request, and a person writes to you on WhatsApp.", "Cảm ơn bạn. Chúng tôi đã nhận yêu cầu và sẽ có người nhắn cho bạn qua WhatsApp.")
            : t("Thanks. An email is on its way, and then a person writes to you.", "Cảm ơn bạn. Email đang được gửi, sau đó sẽ có người trả lời bạn.")}
        </p>
        <p className="mt-2 text-muted">
          {t("Watch for a message about this apartment.", "Hãy chú ý tin nhắn của chúng tôi về căn hộ này.")}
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
    <form key={loaded ? "saved" : "initial"} action={formAction} onSubmit={checkFirst} className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted">
        {t("Leave your email or WhatsApp number, one is enough. We ask the agent if the home is still free and for a viewing, in person or by video. Free for renters.", "Để lại email hoặc số WhatsApp, chỉ cần một trong hai. Chúng tôi hỏi môi giới xem nhà còn trống không và đề nghị cho xem nhà, trực tiếp hoặc qua video. Miễn phí cho người thuê.")}
      </p>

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
          placeholder="you@example.com"
          className={inputClass}
          autoComplete="email"
          autoFocus
          defaultValue={saved.email}
        />
      </div>

      <div>
        <label htmlFor="inquiry_whatsapp" className="mb-1.5 block text-sm font-medium text-charcoal">
          WhatsApp <span className="font-normal text-muted">{t("(with country code)", "(kèm mã quốc gia)")}</span>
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

      {problem || (!isPending && state.error) ? (
        <p role="alert" className="rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {problem ? t(problem.en, problem.vi) : !state.ok && state.tooMany ? t(TOO_MANY.en, TOO_MANY.vi) : state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
      >
        {isPending ? t("Sending…", "Đang gửi…") : t("Send request", "Gửi yêu cầu")}
      </button>
      <p className="text-center text-xs text-muted">{t("We or the agent for this home reply to you about it. If you leave your email, realtors with a partner account write to you through our chat, without seeing your contact details. Our public list of requests shows only area, move-in month, length of stay and price range.", "Chúng tôi hoặc môi giới phụ trách sẽ trả lời bạn về căn nhà này. Nếu bạn để lại email, môi giới có tài khoản đối tác sẽ nhắn cho bạn qua trang của chúng tôi và không thấy thông tin liên hệ của bạn. Danh sách yêu cầu công khai chỉ hiển thị khu vực, tháng dọn vào, thời gian ở và mức giá.")}</p>
    </form>
  );
}
