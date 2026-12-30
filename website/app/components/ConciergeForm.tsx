"use client";

import { useActionState, useState, type FormEvent } from "react";
import { addCameFrom } from "@/lib/came-from";
import { capture } from "@/lib/analytics";
import { T } from "@/components/T";
import { usePick } from "@/components/useLang";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { TOO_MANY } from "@/lib/form-limit-text";
import { AccountAfterRequest, CreateAccountBox } from "@/app/components/RenterAccount";
import { checkRequestContact } from "@/lib/request-contact";
import { useSavedRequestDetails } from "@/app/hooks/useSavedRequestDetails";

const initialState: LeadState = { ok: false, error: "" };

const inputClass =
  "w-full rounded-quieter border border-line bg-foam px-4 py-3 text-charcoal placeholder:text-muted/60 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 transition";

type ConciergeFormProps = {
  initialPreferredArea?: string;
  initialAreaId?: string;
  initialApartmentId?: string;
  listingTitle?: string;
  listingPriceLabel?: string;
};

export function ConciergeForm({
  initialPreferredArea = "",
  initialAreaId,
  initialApartmentId,
  listingTitle,
  listingPriceLabel,
}: ConciergeFormProps = {}) {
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
          budget_range: String(formData.get("budget_range") || "") || null,
          length_of_stay: String(formData.get("length_of_stay") || "") || null,
          preferred_area: String(formData.get("preferred_area") || "") || null,
          has_move_date: !!formData.get("move_date"),
          has_email: !!String(formData.get("email") || "").trim(),
          has_whatsapp: !!String(formData.get("whatsapp") || "").trim(),
          has_zalo: !!String(formData.get("zalo") || "").trim(),
          preferred_contact: String(formData.get("preferred_contact") || "") || null,
          has_apartment_id: !!formData.get("apartment_id"),
          has_area_id: !!formData.get("area_id"),
          wants_account: formData.get("create_account") === "on",
          source: initialApartmentId ? "concierge_form_listing" : "concierge_form",
        });
      } else {
        capture("lead_submit_failed", {
          error: result.error,
          source: initialApartmentId ? "concierge_form_listing" : "concierge_form",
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
      capture("lead_submit_failed", { error: contact.error.en, source: initialApartmentId ? "concierge_form_listing" : "concierge_form" });
    }
  }

  if (state.ok) {
    return (
      <div className="rounded-soft bg-palm-soft px-6 py-10 text-center">
        <p className="font-display text-xl font-semibold text-charcoal">
          {state.replyBy === "whatsapp" ? (
            <T
              en="Thanks. We have your request, and a person writes to you on WhatsApp."
              vi="Cảm ơn bạn. Chúng tôi đã nhận yêu cầu và sẽ có người nhắn cho bạn qua WhatsApp."
            />
          ) : (
            <T
              en="Thanks. An email is on its way, and then a person writes to you."
              vi="Cảm ơn bạn. Email đang được gửi, sau đó sẽ có người trả lời bạn."
            />
          )}
        </p>
        <p className="mt-2 text-muted">
          {listingTitle ? (
            <T
              en="Watch for a message about this apartment."
              vi="Hãy chú ý tin nhắn của chúng tôi về căn hộ này."
            />
          ) : (
            <T en="Watch for a message from us." vi="Hãy chú ý tin nhắn từ chúng tôi." />
          )}
        </p>
        <AccountAfterRequest account={state.account} />
      </div>
    );
  }

  return (
    <form key={loaded ? "saved" : "initial"} action={formAction} onSubmit={checkFirst} className="flex flex-col gap-5">
      {listingTitle ? (
        <div className="rounded-quieter border border-ocean/20 bg-ocean/5 px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ocean">
            <T en="Requesting this home" vi="Bạn đang yêu cầu căn này" />
          </p>
          <p className="mt-1 font-medium text-charcoal">{listingTitle}</p>
          {listingPriceLabel || initialPreferredArea ? (
            <p className="mt-0.5 text-sm text-muted">
              {[initialPreferredArea, listingPriceLabel].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </div>
      ) : null}

      <p className="text-sm text-muted">
        <T
          en="Leave your email or WhatsApp number. One of the two is enough."
          vi="Để lại email hoặc số WhatsApp. Chỉ cần một trong hai."
        />
      </p>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-charcoal">
          <T en="Your email" vi="Email của bạn" />
        </label>
        <input
          type="email"
          id="email"
          name="email"
          placeholder="you@example.com"
          className={inputClass}
          autoComplete="email"
          defaultValue={saved.email}
        />
      </div>
      <div>
        <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-charcoal">
          WhatsApp{" "}
          <span className="font-normal text-muted">
            <T en="(with country code)" vi="(kèm mã quốc gia)" />
          </span>
        </label>
        <input
          type="tel"
          id="whatsapp"
          name="whatsapp"
          placeholder="+84 912 345 678"
          className={inputClass}
          autoComplete="tel"
          defaultValue={saved.whatsapp}
        />
      </div>
      <div>
        <label htmlFor="zalo" className="mb-1.5 block text-sm font-medium text-charcoal">
          Zalo{" "}
          <span className="font-normal text-muted">
            <T en="(optional)" vi="(không bắt buộc)" />
          </span>
        </label>
        <input
          type="tel"
          id="zalo"
          name="zalo"
          defaultValue={saved.zalo}
          placeholder="+84 912 345 678"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="preferred_contact" className="mb-1.5 block text-sm font-medium text-charcoal">
          <T en="Preferred way to reach you" vi="Bạn muốn được liên hệ qua" />
        </label>
        <select
          id="preferred_contact"
          name="preferred_contact"
          defaultValue={saved.preferred_contact ?? "whatsapp"}
          className={inputClass}
        >
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
          <option value="zalo">Zalo</option>
        </select>
      </div>

      <fieldset className="rounded-quieter border border-line/80 px-4 pb-4 pt-3">
        <legend className="px-1 text-xs font-medium uppercase tracking-wide text-muted">
          <T en="Helps us match you (optional)" vi="Giúp chúng tôi gợi ý phù hợp (không bắt buộc)" />
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {!listingTitle ? (
            <div>
              <label htmlFor="budget_range" className="mb-1.5 block text-sm font-medium text-charcoal">
                <T en="Budget" vi="Ngân sách" />
              </label>
              <input
                type="text"
                id="budget_range"
                name="budget_range"
                defaultValue={saved.budget_range}
                placeholder={t("$300–500 / month", "7–12 triệu / tháng")}
                className={inputClass}
              />
            </div>
          ) : null}
          <div>
            <label htmlFor="move_date" className="mb-1.5 block text-sm font-medium text-charcoal">
              <T en="Move-in" vi="Ngày dọn vào" />
            </label>
            <input
              type="text"
              id="move_date"
              name="move_date"
              defaultValue={saved.move_date}
              placeholder={t("ASAP, next month…", "Càng sớm càng tốt, tháng sau…")}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="length_of_stay" className="mb-1.5 block text-sm font-medium text-charcoal">
              <T en="Stay" vi="Thời gian thuê" />
            </label>
            <input
              type="text"
              id="length_of_stay"
              name="length_of_stay"
              defaultValue={saved.length_of_stay}
              placeholder={t("3 months, 1 year…", "3 tháng, 1 năm…")}
              className={inputClass}
            />
          </div>
          {!listingTitle ? (
            <div>
              <label htmlFor="preferred_area" className="mb-1.5 block text-sm font-medium text-charcoal">
                <T en="Neighbourhood" vi="Khu vực" />
              </label>
              <input
                type="text"
                id="preferred_area"
                name="preferred_area"
                defaultValue={initialPreferredArea}
                placeholder={t("An Thuong, My Khe…", "An Thượng, Mỹ Khê…")}
                className={inputClass}
              />
            </div>
          ) : (
            <input type="hidden" name="preferred_area" value={initialPreferredArea} />
          )}
        </div>
      </fieldset>
      {initialAreaId && <input type="hidden" name="area_id" value={initialAreaId} />}
      {initialApartmentId && (
        <input type="hidden" name="apartment_id" value={initialApartmentId} />
      )}
      <CreateAccountBox />
      {problem || (!isPending && state.error) ? (
        <p role="alert" className="rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {problem ? t(problem.en, problem.vi) : !state.ok && state.tooMany ? t(TOO_MANY.en, TOO_MANY.vi) : state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={isPending}
        className="mt-2 rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
      >
        {isPending ? (
          <T en="Sending…" vi="Đang gửi…" />
        ) : listingTitle ? (
          <T en="Send request" vi="Gửi yêu cầu" />
        ) : (
          <T en="Send me apartment options" vi="Gửi cho tôi các căn phù hợp" />
        )}
      </button>
      <p className="text-center text-sm text-muted">
        <T
          en="Free for renters. Realtors with a home that fits can write to you through our chat, without seeing your contact details. Our public list shows only your area, move-in month, length of stay and price range."
          vi="Miễn phí cho người thuê. Môi giới có nhà phù hợp có thể nhắn cho bạn qua trang của chúng tôi, nhưng không thấy thông tin liên hệ của bạn. Danh sách công khai chỉ hiển thị khu vực, tháng dọn vào, thời gian ở và mức giá."
        />
      </p>
    </form>
  );
}
