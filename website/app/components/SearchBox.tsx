"use client";

import type { Area } from "types";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import { areaVi } from "@/lib/area-vi";
import { capture } from "@/lib/analytics";
import { BUDGETS, STAYS } from "@/lib/apartment-search-params";
import { useLocalPath, usePick } from "@/components/useLang";

const field = "block min-w-0 flex-1 px-4 py-3 sm:px-5";
const label = "block text-xs font-semibold text-muted";
const select =
  "mt-0.5 w-full cursor-pointer appearance-none truncate bg-transparent text-base font-medium text-charcoal focus:outline-none";

/** Home page search. A plain form that opens /apartments with the choices in the address, so it works without scripts. */
export function SearchBox({ areas }: { areas: Pick<Area, "id" | "name" | "canonical_area_name">[] }) {
  const t = usePick();
  const localPath = useLocalPath();
  return (
    <>
    <form
      action={localPath("/apartments")}
      role="search"
      onSubmit={(e) => {
        const form = e.currentTarget;
        capture("home_search_submitted", Object.fromEntries(new FormData(form)) as Record<string, string>);
        // Empty choices stay out of the address.
        const fields = Array.from(form.elements) as HTMLInputElement[];
        for (const el of fields) if (el.name && !el.value.trim()) el.disabled = true;
        setTimeout(() => fields.forEach((el) => (el.disabled = false)), 500);
      }}
      className="rounded-3xl bg-white p-2 text-left shadow-[0_18px_50px_rgba(20,30,30,0.25)]"
    >
      <label className="block border-b border-line px-4 py-3 sm:px-5">
        <span className={label}>{t("What are you looking for?", "Bạn đang tìm nhà như thế nào?")}</span>
        <input
          type="search"
          name="q"
          maxLength={120}
          enterKeyHint="search"
          autoComplete="off"
          placeholder={t("2 bedrooms with a pool, near the beach", "2 phòng ngủ, có hồ bơi, gần biển")}
          className="mt-0.5 w-full bg-transparent text-base text-charcoal placeholder:text-muted/80 focus:outline-none"
        />
      </label>
      <div className="flex flex-col sm:flex-row sm:items-center">
        <div className="grid flex-1 grid-cols-2 sm:flex sm:divide-x sm:divide-line">
          <label className={`${field} col-span-2 border-b border-line sm:border-b-0`}>
            <span className={label}>{t("Area", "Khu vực")}</span>
            <select name="area" defaultValue="" className={select}>
              <option value="">{t("All areas", "Tất cả khu vực")}</option>
              {areas.map((a) => (
                <option key={a.id} value={areaPath(a as Area).replace("/areas/", "")}>
                  {t(areaDisplayName(a), areaVi(a).name ?? areaDisplayName(a))}
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            <span className={label}>{t("Budget a month", "Ngân sách mỗi tháng")}</span>
            <select name="max_price" defaultValue="" className={select}>
              <option value="">{t("Any price", "Mọi mức giá")}</option>
              {BUDGETS.map((n) => (
                <option key={n} value={n}>
                  {t(`Up to $${n.toLocaleString("en-US")}`, `Tối đa $${n.toLocaleString("en-US")}`)}
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            <span className={label}>{t("Stay", "Thời gian ở")}</span>
            <select name="max_lease_months" defaultValue="" className={select}>
              <option value="">{t("Any length", "Bao lâu cũng được")}</option>
              {STAYS.map((s) => (
                <option key={s.months} value={s.months}>
                  {t(s.en, s.vi)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="submit"
          className="m-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-ocean px-7 py-4 text-base font-semibold text-white transition hover:bg-ocean-deep"
        >
          <SearchIcon />
          {t("Search", "Tìm kiếm")}
        </button>
      </div>
    </form>
    <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-sm font-medium hero-copy sm:text-base">
      {[
        t("Free for renters", "Miễn phí cho người thuê"),
        t("We ask the agent for you", "Chúng tôi hỏi môi giới giúp bạn"),
        t("Listings come off after 30 days", "Tin đăng tự gỡ sau 30 ngày"),
      ].map((fact) => (
        <li key={fact} className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m4 10.5 4 4 8-9" />
          </svg>
          {fact}
        </li>
      ))}
    </ul>
    </>
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}
