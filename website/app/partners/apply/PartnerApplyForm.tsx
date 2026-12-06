"use client";

import { useActionState } from "react";
import { capture } from "@/lib/analytics";
import {
  submitPartnerApplication,
  type PartnerApplicationState,
} from "@/app/actions/partner-application";
import { PARTNERS_WHATSAPP_URL } from "@/app/lib/contact-links";
import { TrackedLink } from "@/app/components/TrackedLink";
import { useLang } from "@/components/useLang";

const initialState: PartnerApplicationState = { ok: false, error: "" };

const inputClass =
  "w-full rounded-quieter border border-line bg-foam px-4 py-3 text-charcoal placeholder:text-muted/60 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 transition";

export type PartnerApplyAreaOption = { id: string; name: string };

const VI = {
  thanks: "Cảm ơn bạn — chúng tôi sẽ liên hệ trong một đến hai ngày.",
  thanksSub: "Nếu phù hợp, chúng tôi sẽ nhắn qua WhatsApp hoặc email để hướng dẫn tiếp.",
  name: "Họ tên", email: "Email", whatsapp: "Số WhatsApp / Zalo", company: "Công ty / môi giới", optional: "(không bắt buộc)",
  facebook: "Trang Facebook", role: "Bạn là", select: "Chọn…", agent: "Môi giới", owner: "Chủ nhà", pm: "Quản lý tòa nhà / căn hộ", other: "Khác",
  areas: "Khu vực bạn có nhà", noAreas: "Không tải được danh sách khu vực — hãy ghi khu vực vào ô ghi chú.",
  note: "Cho chúng tôi biết về căn nhà", notePh: "Khu vực, số phòng ngủ, diện tích, giá mong muốn, thuê ngắn hay dài hạn…",
  submit: "Gửi đăng ký", sending: "Đang gửi…", reply: "Chúng tôi trả lời trong vài ngày. Không spam.", chat: "Muốn nhắn tin?", wa: "Nhắn WhatsApp",
};
const EN = {
  thanks: "Thanks — we’ll be in touch within a day or two.",
  thanksSub: "If it looks like a fit, we’ll follow up on WhatsApp or email about Partner Studio access.",
  name: "Your name", email: "Email", whatsapp: "WhatsApp number", company: "Company / agency", optional: "(optional)",
  facebook: "Facebook page", role: "You are", select: "Select…", agent: "Real estate agent", owner: "Property owner", pm: "Property manager", other: "Other",
  areas: "Areas you cover", noAreas: "{c.noAreas}",
  note: "Tell us about your inventory", notePh: "Roughly how many apartments, typical price range, short vs long stays…",
  submit: "Submit application", sending: "Sending…", reply: "We reply within a few days. No spam.", chat: "Prefer chat?", wa: "Message on WhatsApp",
};

export function PartnerApplyForm({
  areas,
  locale: forced,
}: {
  areas: PartnerApplyAreaOption[];
  locale?: "en" | "vi";
}) {
  const globalLang = useLang();
  const locale = forced ?? globalLang;
  const c = locale === "vi" ? VI : EN;
  const [state, formAction, isPending] = useActionState(
    async (_: PartnerApplicationState, formData: FormData) => {
      const result = await submitPartnerApplication(formData);
      if (result.ok) {
        const selectedAreas = formData
          .getAll("areas")
          .map((v) => String(v).trim())
          .filter(Boolean);
        capture("partner_application_submitted", {
          has_company: !!String(formData.get("company_name") || "").trim(),
          has_facebook_page: !!String(formData.get("facebook_page") || "").trim(),
          has_role: !!String(formData.get("role") || "").trim(),
          has_areas: selectedAreas.length > 0,
          areas_count: selectedAreas.length,
          has_inventory_note: !!String(formData.get("inventory_note") || "").trim(),
          source: "partner_apply_form",
          locale,
        });
      } else {
        capture("partner_application_submit_failed", {
          error: result.error,
          source: "partner_apply_form",
        });
      }
      return result;
    },
    initialState,
  );

  if (state.ok) {
    return (
      <div className="rounded-soft bg-palm-soft px-6 py-10 text-center">
        <p className="font-display text-xl font-semibold text-charcoal">
          {c.thanks}
        </p>
        <p className="mt-2 text-muted">{c.thanksSub}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" lang={locale}>
      <input type="hidden" name="source" value={locale === "vi" ? "website_vi" : "website"} />
      {state.ok === false && state.error && (
        <p className="rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.name} <span className="text-ocean">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          autoComplete="name"
          placeholder="e.g. Minh Nguyen"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.email} <span className="text-ocean">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@agency.com"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.whatsapp} <span className="text-ocean">*</span>
        </label>
        <input
          type="text"
          id="whatsapp"
          name="whatsapp"
          required
          autoComplete="tel"
          placeholder="e.g. +84 912 345 678"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="company_name" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.company} <span className="text-muted">{c.optional}</span>
        </label>
        <input
          type="text"
          id="company_name"
          name="company_name"
          autoComplete="organization"
          placeholder="e.g. Da Nang Homes"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="facebook_page" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.facebook} <span className="text-muted">{c.optional}</span>
        </label>
        <input
          type="text"
          id="facebook_page"
          name="facebook_page"
          inputMode="url"
          autoComplete="url"
          placeholder="https://www.facebook.com/your-page"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="role" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.role} <span className="text-muted">{c.optional}</span>
        </label>
        <select id="role" name="role" defaultValue="" className={inputClass}>
          <option value="" disabled>
            {c.select}
          </option>
          <option value="agent">{c.agent}</option>
          <option value="owner">{c.owner}</option>
          <option value="property_manager">{c.pm}</option>
          <option value="other">{c.other}</option>
        </select>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-charcoal">
          {c.areas} <span className="font-normal text-muted">{c.optional}</span>
        </legend>
        {areas.length === 0 ? (
          <p className="text-sm text-muted">Area list unavailable — you can mention areas in the note below.</p>
        ) : (
          <div className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {areas.map((area) => (
              <label
                key={area.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-quieter border border-line bg-foam px-3 py-2.5 transition hover:border-ocean/40"
              >
                <input
                  type="checkbox"
                  name="areas"
                  value={area.name}
                  className="h-4 w-4 rounded border-line text-ocean focus:ring-ocean/30"
                />
                <span className="text-sm text-charcoal">{area.name}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <div>
        <label htmlFor="inventory_note" className="mb-1.5 block text-sm font-medium text-charcoal">
          {c.note} <span className="text-muted">{c.optional}</span>
        </label>
        <textarea
          id="inventory_note"
          name="inventory_note"
          rows={4}
          placeholder={c.notePh}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="mt-2 rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
      >
        {isPending ? c.sending : c.submit}
      </button>
      <p className="text-center text-sm text-muted">
        {c.reply}
        {PARTNERS_WHATSAPP_URL ? (
          <>
            {" "}
            {c.chat}{" "}
            <TrackedLink
              href={PARTNERS_WHATSAPP_URL}
              event="partners_whatsapp_clicked"
              eventProps={{ source: "partner_apply_form" }}
              className="font-medium text-ocean transition hover:text-ocean-deep"
            >
              {c.wa}
            </TrackedLink>
          </>
        ) : null}
      </p>
    </form>
  );
}
