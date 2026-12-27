"use client";

import { Fragment } from "react";
import { useSearchParams } from "next/navigation";
import type { Area } from "types";
import { T } from "@/components/T";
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
  if (q.maxLeaseMonths === SHORT_TERM_MONTHS) return [GUIDES.short, GUIDES.length];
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

/** Homes and typical rent for this search. Hidden once a visitor changes a filter, because the figures no longer match. */
export function BrowseFacts({ facts, query: factsQuery, areaSearches, areas }: Props) {
  const { query } = linkToBrowseQuery(new URLSearchParams(useSearchParams()), areas);
  if (browseLink({ ...query, sort: undefined }, areas) !== browseLink({ ...factsQuery, sort: undefined }, areas)) return null;
  return (
    <div className="mt-12 max-w-2xl border-t border-line pt-6">
      <h2 className="font-display text-xl font-semibold text-charcoal">
        <T en="Typical rents" vi="Giá thuê phổ biến" />
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
        {facts.map((s) => (
          <Fragment key={s.en}>
            <T en={s.en} vi={s.vi} />{" "}
          </Fragment>
        ))}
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
        {guidesFor(query).map((g) => (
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
