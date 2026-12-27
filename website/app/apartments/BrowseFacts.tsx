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
      {query.maxLeaseMonths === SHORT_TERM_MONTHS && (
        <TrackedLink
          href="/moving-guide/one-to-three-month-rentals"
          event="popular_search_clicked"
          eventProps={{ label: "Short-term guide", source: "apartments_facts" }}
          className={`mt-6 inline-block text-sm sm:text-base ${LINK}`}
        >
          <T en="How to rent for one to three months →" vi="Cách thuê nhà từ một đến ba tháng →" />
        </TrackedLink>
      )}
    </div>
  );
}
