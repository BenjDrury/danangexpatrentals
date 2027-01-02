"use client";

import { Fragment, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { Area } from "types";
import { T } from "@/components/T";
import { useLang } from "@/components/useLang";
import type { Text } from "@/lib/home-facts";
import { BrowseTitle } from "@/app/components/BrowseTitle";
import { TrackedLink } from "@/app/components/TrackedLink";
import { SHORT_TERM_MONTHS, browseLink, describeBrowse, linkToBrowseQuery, type BrowseQuery } from "@/lib/apartment-search-params";

const LINK = "font-semibold text-ocean transition hover:text-ocean-deep";

const GUIDES = {
  house: { slug: "rent-a-house", en: "How to rent a house or villa in Da Nang", vi: "Cách thuê nhà nguyên căn hoặc biệt thự ở Đà Nẵng" },
  short: { slug: "one-to-three-month-rentals", en: "How to rent for one to three months", vi: "Cách thuê nhà từ một đến ba tháng" },
  length: { slug: "short-term-or-long-term-rental", en: "Short-term or long-term: which lease to choose", vi: "Thuê ngắn hạn hay dài hạn: nên chọn thời hạn nào" },
  foreigner: { slug: "rent-apartment-as-foreigner", en: "How to rent an apartment as a foreigner", vi: "Cách thuê căn hộ dành cho người nước ngoài" },
};

/** The guides that answer the questions behind this search. */
function guidesFor(q: Partial<BrowseQuery>) {
  if (q.propertyType === "house" || q.propertyType === "villa") return [GUIDES.house, GUIDES.length];
  if (q.maxLeaseMonths != null && q.maxLeaseMonths <= SHORT_TERM_MONTHS) return [GUIDES.short, GUIDES.length];
  return [GUIDES.foreigner, GUIDES.length];
}

type Props = {
  facts: Text[];
  /** The search the figures are for. */
  query: Partial<BrowseQuery>;
  /** The same search in each area with enough homes. */
  areaSearches: Partial<BrowseQuery>[];
  areas: Pick<Area, "id" | "name" | "canonical_area_name">[];
};

function Sentences({ facts }: { facts: Text[] }) {
  const lang = useLang();
  return facts.map((s) => (
    <Fragment key={s.en}>
      <T en={lang === "en" ? s.en : (s.plain ?? s.en)} vi={s.vi} />{" "}
    </Fragment>
  ));
}

/** False once a visitor changes a filter: the figures no longer match. */
function useStillMatches(factsQuery: Partial<BrowseQuery>, areas: Props["areas"]): boolean {
  const { query } = linkToBrowseQuery(new URLSearchParams(useSearchParams()), areas);
  return browseLink({ ...query, sort: undefined }, areas) === browseLink({ ...factsQuery, sort: undefined }, areas);
}

/** Sentences that open the page: number of homes, then rent. */
const LEAD = 2;

/** The answer under the heading, where AI assistants and search engines look first. `children` is shown without figures. */
export function BrowseLead({ facts, query, areas, children }: Pick<Props, "query" | "areas"> & { facts: Text[] | null; children: ReactNode }) {
  const matches = useStillMatches(query, areas);
  return facts && matches ? <Sentences facts={facts.slice(0, LEAD)} /> : children;
}

/** The rest about the homes and rents of this search. Hidden once a visitor changes a filter, because the figures no longer match. */
export function BrowseFacts({ facts, query: factsQuery, areaSearches, areas }: Props) {
  if (!useStillMatches(factsQuery, areas)) return null;
  return (
    <div className="mt-12 max-w-2xl border-t border-line pt-6">
      <h2 className="font-display text-xl font-semibold text-charcoal">
        <T en="About these homes" vi="Về các căn này" />
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
        <Sentences facts={facts.slice(LEAD)} />
        <T
          en="Each home comes off the site 30 days after it was last posted or confirmed."
          vi="Mỗi căn được gỡ khỏi trang sau 30 ngày kể từ lần đăng hoặc xác nhận gần nhất."
        />
      </p>
      {areaSearches.length > 0 && (
        <ul className="mt-6 flex flex-col gap-3 text-sm sm:text-base">
          {areaSearches.map((q) => (
            <li key={q.areaId}>
              <TrackedLink
                href={browseLink(q, areas)}
                event="popular_search_clicked"
                eventProps={{ label: describeBrowse(q).en, source: "apartments_by_area" }}
                className={LINK}
              >
                <BrowseTitle query={q} />
              </TrackedLink>
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-6 flex flex-col gap-3 text-sm sm:text-base">
        {guidesFor(factsQuery).map((g) => (
          <li key={g.slug}>
            <TrackedLink
              href={`/moving-guide/${g.slug}`}
              event="popular_search_clicked"
              eventProps={{ label: g.slug, source: "apartments_facts" }}
              className={LINK}
            >
              <T en={`${g.en} →`} vi={`${g.vi} →`} />
            </TrackedLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
