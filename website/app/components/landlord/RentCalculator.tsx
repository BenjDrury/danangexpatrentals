"use client";

import Link from "@/components/Link";
import { useMemo, useRef, useState } from "react";
import { capture } from "@/lib/analytics";
import { CtaButton } from "@/app/components/CtaButton";
import {
  estimateRent,
  formatVndShort,
  rentalYield,
  type Comp,
  type Condition,
} from "@/lib/landlord/rent-estimate";
import { PATHS, UI, type Locale, applyHref } from "@/lib/landlord/content";

type AreaOpt = { id: string; name: string; n: number };

const COPY = {
  vi: {
    area: "Khu vực",
    bedrooms: "Số phòng ngủ",
    size: "Diện tích (m²)",
    sizeHint: "Không bắt buộc, nhưng nhập vào sẽ sát hơn",
    condition: "Nội thất & tình trạng",
    cond: { basic: "Đơn giản, nhà đã cũ", standard: "Nội thất đầy đủ, bình thường", premium: "Mới, cao cấp, có hồ bơi/gym" } as Record<Condition, string>,
    value: "Nhà đang trị giá khoảng (tỷ ₫)",
    valueHint: "Không bắt buộc. Nhập để xem cho thuê sinh lời bao nhiêu mỗi năm so với giá trị nhà.",
    resultTitle: "Giá thuê gợi ý mỗi tháng",
    basisArea: (n: number) => `Tính từ ${n} tin đang cho thuê cùng khu, cùng số phòng ngủ.`,
    basisCity: (n: number) => `Khu này còn ít tin, nên chúng tôi tham khảo ${n} tin cùng số phòng ngủ ở Đà Nẵng và Hội An.`,
    usedSize: "Đã tính theo diện tích của bạn.",
    confidence: { high: "Số liệu khá đầy đủ", medium: "Số liệu ở mức vừa đủ", low: "Số liệu còn ít, chỉ nên tham khảo", none: "" },
    quick: "Thuê nhanh",
    target: "Nên đặt",
    premium: "Giá cao",
    perSqm: "Giá thuê phổ biến trong khu",
    none: "Loại căn này chưa có đủ tin để so sánh. Bạn thử chọn số phòng ngủ khác, hoặc nhắn cho chúng tôi để được tư vấn trực tiếp nhé.",
    yieldTitle: "Cho thuê sinh lời bao nhiêu?",
    gross: "Mỗi năm",
    net: "Nếu trống 1 tháng",
    payback: "Thu hồi vốn sau",
    years: "năm",
    yieldNote: "Chưa trừ thuế, chi phí sửa chữa và quản lý. Bạn có thể so với lãi gửi tiết kiệm hoặc giá bán để cân nhắc.",
    compsTitle: "Những căn tương tự đang đăng",
    view: "Xem tin",
    sqm: "m²",
    cta: "Đăng nhà của bạn",
  },
  en: {
    area: "Area",
    bedrooms: "Bedrooms",
    size: "Size (m²)",
    sizeHint: "Optional, improves accuracy",
    condition: "Furnishing & condition",
    cond: { basic: "Basic / older", standard: "Fully furnished, standard", premium: "New, premium, building amenities" } as Record<Condition, string>,
    value: "Property value (billion ₫)",
    valueHint: "Optional: to see rental yield and compare with selling",
    resultTitle: "Suggested monthly rent",
    basisArea: (n: number) => `Based on ${n} live listings in the same area with the same bedrooms.`,
    basisCity: (n: number) => `Few listings in this area, so based on ${n} listings with the same bedrooms across Da Nang and Hoi An.`,
    usedSize: "Adjusted for size.",
    confidence: { high: "Confidence: high", medium: "Confidence: medium", low: "Confidence: low (limited data)", none: "" },
    quick: "Rent quickly",
    target: "Suggested",
    premium: "Stretch (needs a great place)",
    perSqm: "Area median per m²",
    none: "Not enough data for this selection. Try a different bedroom count or contact us for a manual estimate.",
    yieldTitle: "Rental yield",
    gross: "Gross yield",
    net: "After 1 vacant month",
    payback: "Payback",
    years: "years",
    yieldNote: "Before tax, maintenance and management. Compare with savings rates or a sale price.",
    compsTitle: "Comparable listings",
    view: "View listing",
    sqm: "m²",
    cta: "List your place",
  },
};

const input =
  "w-full rounded-quieter border border-line bg-foam px-4 py-3 text-charcoal focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 transition";

export function RentCalculator({ locale, areas, comps }: { locale: Locale; areas: AreaOpt[]; comps: Comp[] }) {
  const c = COPY[locale];
  const t = UI[locale];
  const [areaId, setAreaId] = useState(areas[0]?.id ?? "");
  const [bedrooms, setBedrooms] = useState(1);
  const [size, setSize] = useState("");
  const [condition, setCondition] = useState<Condition>("standard");
  const [value, setValue] = useState("");
  const tracked = useRef(false);

  const est = useMemo(
    () => estimateRent(comps, { areaId, bedrooms, sizeSqm: size ? Number(size) : null, condition }),
    [comps, areaId, bedrooms, size, condition],
  );
  const yieldRes = useMemo(() => {
    const v = Number(value.replace(",", "."));
    return v > 0 && est.mid > 0 ? rentalYield(est.mid, v * 1_000_000_000) : null;
  }, [value, est.mid]);

  function touch() {
    if (tracked.current) return;
    tracked.current = true;
    capture("rent_calculator_used", { locale, area_id: areaId });
  }

  const pct = (n: number) => (locale === "vi" ? n.toFixed(1).replace(".", ",") : n.toFixed(1));
  const fmt = (v: number) => formatVndShort(v, locale);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <form className="space-y-5 rounded-soft border border-line bg-white p-6 sm:p-8" onChange={touch} onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="area" className="mb-1.5 block text-sm font-medium text-charcoal">{c.area}</label>
          <select id="area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className={input}>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.n})</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="beds" className="mb-1.5 block text-sm font-medium text-charcoal">{c.bedrooms}</label>
          <select id="beds" value={bedrooms} onChange={(e) => setBedrooms(Number(e.target.value))} className={input}>
            {[0, 1, 2, 3, 4].map((b) => (
              <option key={b} value={b}>{t.bedroomsLabel(b)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="size" className="mb-1.5 block text-sm font-medium text-charcoal">{c.size}</label>
          <input id="size" inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value.replace(/[^\d]/g, ""))} placeholder="55" className={input} />
          <p className="mt-1 text-xs text-muted">{c.sizeHint}</p>
        </div>
        <div>
          <label htmlFor="cond" className="mb-1.5 block text-sm font-medium text-charcoal">{c.condition}</label>
          <select id="cond" value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className={input}>
            {(Object.keys(c.cond) as Condition[]).map((k) => (
              <option key={k} value={k}>{c.cond[k]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="val" className="mb-1.5 block text-sm font-medium text-charcoal">{c.value}</label>
          <input id="val" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="3" className={input} />
          <p className="mt-1 text-xs text-muted">{c.valueHint}</p>
        </div>
      </form>

      <div className="space-y-6" aria-live="polite">
        <div className="rounded-soft border border-line bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-charcoal">{c.resultTitle}</h2>
          {est.basis === "none" ? (
            <p className="mt-4 text-muted">{c.none}</p>
          ) : (
            <>
              <p className="mt-3 font-display text-4xl font-semibold text-ocean">
                {fmt(est.mid)}
                <span className="ml-1 text-base font-medium text-muted">{t.perMonth}</span>
              </p>
              <dl className="mt-5 grid grid-cols-1 gap-3 text-center text-sm min-[420px]:grid-cols-3">
                <div className="rounded-quieter bg-foam p-3">
                  <dt className="text-muted">{c.quick}</dt>
                  <dd className="mt-1 font-semibold text-charcoal">{fmt(est.low)}</dd>
                </div>
                <div className="rounded-quieter bg-palm-soft p-3">
                  <dt className="text-muted">{c.target}</dt>
                  <dd className="mt-1 font-semibold text-charcoal">{fmt(est.mid)}</dd>
                </div>
                <div className="rounded-quieter bg-foam p-3">
                  <dt className="text-muted">{c.premium}</dt>
                  <dd className="mt-1 font-semibold text-charcoal">{fmt(est.high)}</dd>
                </div>
              </dl>
              <p className="mt-4 text-sm text-muted">
                {est.basis === "area" ? c.basisArea(est.sampleSize) : c.basisCity(est.sampleSize)}
                {est.usedSize ? ` ${c.usedSize}` : ""} {c.confidence[est.confidence]}.
              </p>
              {est.medianPerSqm && (
                <p className="mt-1 text-sm text-muted">
                  {c.perSqm}: {Math.round(est.medianPerSqm / 1000).toLocaleString(locale === "vi" ? "vi-VN" : "en-US")}{locale === "vi" ? " nghìn" : "k"} ₫/m²
                </p>
              )}
              <p className="mt-4 text-xs text-muted">{t.method}</p>
            </>
          )}
        </div>

        {yieldRes && (
          <div className="rounded-soft border border-line bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-charcoal">{c.yieldTitle}</h2>
            <dl className="mt-4 grid grid-cols-1 gap-3 text-center text-sm min-[420px]:grid-cols-3">
              <div className="rounded-quieter bg-foam p-3">
                <dt className="text-muted">{c.gross}</dt>
                <dd className="mt-1 font-semibold text-charcoal">{pct(yieldRes.grossYieldPct)}%</dd>
              </div>
              <div className="rounded-quieter bg-foam p-3">
                <dt className="text-muted">{c.net}</dt>
                <dd className="mt-1 font-semibold text-charcoal">{pct(yieldRes.netOfVacancyPct)}%</dd>
              </div>
              <div className="rounded-quieter bg-foam p-3">
                <dt className="text-muted">{c.payback}</dt>
                <dd className="mt-1 font-semibold text-charcoal">{Math.round(yieldRes.paybackYears)} {c.years}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted">{c.yieldNote}</p>
          </div>
        )}

        {est.comps.length > 0 && (
          <div className="rounded-soft border border-line bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-charcoal">{c.compsTitle}</h2>
            <ul className="mt-4 divide-y divide-line">
              {est.comps.map((x) => (
                <li key={x.path} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-charcoal">
                    {t.bedroomsLabel(x.bedrooms)}
                    {x.sizeSqm ? ` · ${Math.round(x.sizeSqm)} ${c.sqm}` : ""} · <strong>{fmt(x.priceVnd)}</strong>
                  </span>
                  <Link href={x.path} className="shrink-0 font-medium text-ocean hover:text-ocean-deep">
                    {c.view} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <CtaButton href={applyHref(locale)} variant="primary" event="landlord_apply_clicked" eventProps={{ locale, source: "calculator", has_estimate: est.basis !== "none" }}>
            {c.cta}
          </CtaButton>
          <CtaButton href={PATHS[locale].prices} variant="secondary">
            {t.toolsPricesTitle}
          </CtaButton>
        </div>
      </div>
    </div>
  );
}
