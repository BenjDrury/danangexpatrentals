import type { OpenRequest } from "types";
import Link from "@/components/Link";
import { Section, SectionHero } from "@/app/components/sections";
import { areaDisplayName } from "@/lib/area-utils";
import { getAreas } from "@/lib/data";
import { applyHref, BASE } from "@/lib/landlord/content";
import { getOpenRequests } from "@/lib/open-requests";
import { partnerAppUrl } from "@/lib/renter/login-link";

const COPY = {
  en: {
    title: "Renters looking for a home now",
    subtitle: "Open requests from people who want to rent in Da Nang and Hoi An. If you have a home that is close to a request, you can write to the renter from Partner Studio.",
    count: (n: number) => (n === 1 ? "1 renter is looking" : `${n} renters are looking`),
    move: "Moving in",
    now: "As soon as possible",
    stay: "Staying",
    stays: { short: "About 1 month", medium: "2 to 3 months", half: "4 to 6 months", long: "More than 6 months" },
    budget: "Budget",
    homes: "Asked about",
    month: "a month",
    upTo: "up to",
    from: "from",
    beds: (n: number) => (n === 0 ? "studio" : n >= 4 ? "4+ bedrooms" : n === 1 ? "1 bedroom" : `${n} bedrooms`),
    empty: "No open requests right now. New ones show up here within the hour.",
    failed: "The requests cannot be loaded right now. Try again in a few minutes.",
    ctaTitle: "Have a home that fits?",
    ctaBody: "With a partner account, you pick a home of yours that is close to a request in area, price and bedrooms, and we open a chat with the renter. They decide whether to answer and whether to share how to reach them.",
    apply: "Apply to partner",
    open: "I have an account",
    privacy: "We show the area, month, length of stay and price range. Names, contact details and what renters wrote stay private.",
    back: "← For owners",
  },
  vi: {
    title: "Khách đang tìm nhà",
    subtitle: "Yêu cầu của khách muốn thuê nhà ở Đà Nẵng và Hội An. Nếu bạn có nhà gần với yêu cầu, bạn có thể nhắn cho khách từ Partner Studio.",
    count: (n: number) => `${n} khách đang tìm nhà`,
    move: "Dọn vào",
    now: "Càng sớm càng tốt",
    stay: "Thời gian ở",
    stays: { short: "Khoảng 1 tháng", medium: "2 đến 3 tháng", half: "4 đến 6 tháng", long: "Trên 6 tháng" },
    budget: "Ngân sách",
    homes: "Đã hỏi về",
    month: "mỗi tháng",
    upTo: "tối đa",
    from: "từ",
    beds: (n: number) => (n === 0 ? "studio" : n >= 4 ? "từ 4 phòng ngủ" : `${n} phòng ngủ`),
    empty: "Hiện chưa có yêu cầu nào. Yêu cầu mới sẽ hiện ở đây trong vòng một giờ.",
    failed: "Hiện chưa tải được danh sách. Vui lòng thử lại sau vài phút.",
    ctaTitle: "Bạn có nhà phù hợp?",
    ctaBody: "Với tài khoản đối tác, bạn chọn một căn gần với yêu cầu về khu vực, giá và số phòng ngủ, rồi chúng tôi mở cuộc trò chuyện với khách. Khách tự quyết định có trả lời và có chia sẻ cách liên hệ hay không.",
    apply: "Đăng ký hợp tác",
    open: "Tôi đã có tài khoản",
    privacy: "Chúng tôi hiển thị khu vực, tháng dọn vào, thời gian ở và mức giá. Tên, thông tin liên hệ và nội dung khách viết được giữ riêng.",
    back: "← Dành cho chủ nhà",
  },
} as const;

type Locale = keyof typeof COPY;

function price(range: { min: number | null; max: number | null }, c: (typeof COPY)[Locale]): string | null {
  const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
  if (range.min != null && range.max != null) return `${usd(range.min)}–${usd(range.max)} ${c.month}`;
  if (range.max != null) return `${c.upTo} ${usd(range.max)} ${c.month}`;
  return range.min != null ? `${c.from} ${usd(range.min)} ${c.month}` : null;
}

function facts(r: OpenRequest, locale: Locale): [string, string][] {
  const c = COPY[locale];
  const month = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const homes = r.homes ? [r.homes.bedrooms.map(c.beds).join(", "), price(r.homes, c)].filter(Boolean).join(" · ") : "";
  const all: [string, string | null][] = [
    [c.move, r.move === "now" ? c.now : r.move ? month(r.move) : null],
    [c.stay, r.stay ? c.stays[r.stay] : null],
    [c.budget, r.budget ? price(r.budget, c) : null],
    [c.homes, homes || null],
  ];
  return all.filter((f): f is [string, string] => !!f[1]);
}

/** What renters look for right now, for realtors and owners. Nothing here can be traced to a person. */
export async function RenterRequests({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const [requests, areas] = await Promise.all([getOpenRequests(), getAreas()]);
  const name = new Map(areas.map((a) => [a.id, areaDisplayName(a)]));
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <SectionHero variant="page" title={c.title} subtitle={c.subtitle} />
      <Section bg="bg-foam" className="!pt-0">
        {requests?.length ? (
          <>
            <h2 className="font-display text-xl font-semibold text-charcoal">{c.count(requests.length)}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((r, i) => (
                <li key={i} className="rounded-soft border border-line bg-white p-5">
                  <h3 className="font-display text-base font-semibold text-charcoal">{r.areas.map((a) => name.get(a) ?? a).join(", ")}</h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    {facts(r, locale).map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4">
                        <dt className="shrink-0 text-muted">{label}</dt>
                        <dd className="text-right font-medium text-charcoal">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="rounded-soft border border-line bg-white p-6 text-muted">{requests ? c.empty : c.failed}</p>
        )}
        <div className="mt-8 rounded-soft border border-line bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-charcoal">{c.ctaTitle}</h2>
          <p className="mt-2 max-w-2xl text-muted">{c.ctaBody}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={applyHref(locale)} className="inline-flex min-h-11 items-center rounded-full bg-ocean px-5 font-semibold text-white transition hover:bg-ocean-deep">
              {c.apply}
            </Link>
            <a href={`${partnerAppUrl()}/leads`} className="inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold text-ocean transition hover:bg-sand">
              {c.open}
            </a>
          </div>
        </div>
        <p className="mt-6 max-w-2xl text-sm text-muted">{c.privacy}</p>
        <p className="mt-6 text-sm">
          <Link href={BASE[locale]} className="font-medium text-ocean hover:text-ocean-deep">
            {c.back}
          </Link>
        </p>
      </Section>
    </div>
  );
}
