import type { Area } from "types";
import { EXAMPLE_QUERIES, LANDING_QUERIES, browseLink, describeBrowse } from "@/lib/apartment-search-params";
import { BrowseTitle } from "./BrowseTitle";
import { TrackedLink } from "./TrackedLink";

/** Links to filtered lists. Plain links, so visitors, search engines and AI assistants can all open them. */
export function PopularSearches({ areas, source }: { areas: Area[]; source: string }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {[...LANDING_QUERIES, ...EXAMPLE_QUERIES].map((q) => {
        const href = browseLink(q, areas);
        const label = describeBrowse(q, { short: true });
        return (
          <li key={href}>
            <TrackedLink
              href={href}
              event="popular_search_clicked"
              eventProps={{ label: label.en, source }}
              className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-charcoal transition hover:border-ocean/50 hover:text-ocean"
            >
              <BrowseTitle query={q} short />
            </TrackedLink>
          </li>
        );
      })}
    </ul>
  );
}
