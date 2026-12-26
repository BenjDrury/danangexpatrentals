import { areaVi } from "@/lib/area-vi";
import Link from "@/components/Link";
import { T } from "@/components/T";
import type { Area } from "types";
import { Section } from "@/app/components/sections";
import {
  areaDisplayName,
  formatAreaPriceDisplay,
  formatAliases,
  getWhoTags,
} from "@/lib/area-utils";
import { titleCasePhrase } from "@/lib/area-display";

type AreaIntroProps = { area: Area };

/**
 * Editorial intro for area pages — unique copy from area fields for SEO depth,
 * plus internal links to apartments, guides, and matching.
 */
export function AreaIntro({ area }: AreaIntroProps) {
  const label = areaDisplayName(area);
  const aliases = formatAliases(area.aliases);
  const vibe = area.vibe?.trim();
  const who = getWhoTags(area.who).map(titleCasePhrase);
  const rent = formatAreaPriceDisplay(area) ?? area.price_range?.trim() ?? null;
  const pros = area.pros?.trim();
  const cons = area.cons?.trim();

  const t = areaVi(area);
  const nameVi = t.name ?? label;

  const sentences: { en: string; vi: string }[] = [];
  sentences.push({
    en: `${label} is one of the neighbourhoods expats and remote workers consider when renting in Da Nang.`,
    vi: `${nameVi} là một trong những khu vực mà người nước ngoài và người làm việc từ xa thường cân nhắc khi thuê nhà ở Đà Nẵng.`,
  });
  if (vibe) {
    const v = vibe.replace(/\.$/, "").toLowerCase();
    sentences.push({ en: `The area feels ${v}.`, vi: `Cảm nhận chung về khu vực: ${(t.vibe ?? v).toLowerCase()}.` });
  }
  if (who.length > 0) {
    const w = who.join(", ").toLowerCase();
    sentences.push({ en: `It tends to suit ${w}.`, vi: `Thường phù hợp với: ${t.who ?? w}.` });
  }
  if (rent) {
    sentences.push({ en: `Typical rents sit around ${rent}.`, vi: `Giá thuê thường vào khoảng ${rent}.` });
  }
  if (aliases) {
    sentences.push({ en: `You may also hear it called ${aliases}.`, vi: `Bạn cũng có thể nghe khu này được gọi là ${t.aliases ?? aliases}.` });
  }

  return (
    <Section bg="bg-foam" className="!py-12 sm:!py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-medium text-ocean"><T en="Living here" vi="Sống ở đây" /></p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en={`Is ${label} right for you?`} vi={`${nameVi} có phù hợp với bạn không?`} />
        </h2>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
          {sentences.map((s) => (
            <p key={s.en}>
              <T en={s.en} vi={s.vi} />
            </p>
          ))}
          {pros ? (
            <p>
              <span className="font-medium text-charcoal"><T en="What people like: " vi="Điểm được yêu thích: " /></span>
              <T en={pros} vi={t.pros ?? pros} />
            </p>
          ) : null}
          {cons ? (
            <p>
              <span className="font-medium text-charcoal"><T en="What to weigh: " vi="Điểm cần cân nhắc: " /></span>
              <T en={cons} vi={t.cons ?? cons} />
            </p>
          ) : null}
        </div>

        <nav
          aria-label="Related pages / Trang liên quan"
          className="mt-10 flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-6 text-sm font-semibold"
        >
          <Link href="/apartments" className="text-ocean transition hover:text-ocean-deep">
            <T en="Browse apartments →" vi="Xem căn hộ →" />
          </Link>
          <Link
            href="/moving-guide/neighbourhoods"
            className="text-ocean transition hover:text-ocean-deep"
          >
            <T en="Neighbourhoods guide →" vi="Cẩm nang khu vực →" />
          </Link>
          <Link
            href="/moving-guide/cost-of-living"
            className="text-ocean transition hover:text-ocean-deep"
          >
            <T en="Cost of living →" vi="Chi phí sinh hoạt →" />
          </Link>
          <Link
            href={`/contact?areaId=${encodeURIComponent(area.id)}&preferred_area=${encodeURIComponent(label)}`}
            className="text-ocean transition hover:text-ocean-deep"
          >
            <T en="Get matched here →" vi="Nhờ chúng tôi tìm nhà ở khu này →" />
          </Link>
        </nav>
      </div>
    </Section>
  );
}
