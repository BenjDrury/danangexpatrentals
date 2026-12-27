import { Fragment } from "react";
import type { Area } from "types";
import { T } from "@/components/T";
import { Section } from "@/app/components/sections";
import { ListingsUpdated } from "@/app/components/ListingsUpdated";
import { TrackedLink } from "@/app/components/TrackedLink";
import { browseLink, searchPlace } from "@/lib/apartment-search-params";
import { factsSentence, type HomeFacts } from "@/lib/home-facts";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Live asking rents, first on the page: the question most visitors and AI assistants arrive with. */
export function AreaRentFacts({ area, facts, updated }: { area: Area; facts: HomeFacts; updated?: string }) {
  if (facts.total === 0) return null;
  const place = searchPlace(area.id);
  const sentences = factsSentence(facts, { areaId: area.id });

  return (
    <Section id="rent" bg="bg-white" className="!py-12 sm:!py-16">
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en={`What homes cost in ${place.en}`} vi={`Giá thuê nhà tại ${place.vi}`} />
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          {sentences.map((s) => (
            <Fragment key={s.en}>
              <T en={s.en} vi={s.vi} />{" "}
            </Fragment>
          ))}
        </p>
        <ListingsUpdated date={updated} className="mt-3" />
        {facts.rows.length > 0 && (
          <>
            <table className="mt-6 w-full border-t border-line text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b border-line text-sm text-muted">
                  <th scope="col" className="py-3 pr-3 font-medium"><T en="Bedrooms" vi="Loại nhà" /></th>
                  <th scope="col" className="py-3 pr-3 font-medium"><T en="Typical rent" vi="Giá phổ biến" /></th>
                  <th scope="col" className="py-3 pr-3 font-medium"><T en="Half ask between" vi="Một nửa số căn" /></th>
                  <th scope="col" className="py-3 text-right font-medium"><T en="Homes" vi="Số căn" /></th>
                </tr>
              </thead>
              <tbody>
                {facts.rows.map((r) => (
                  <tr key={r.unitType} className="border-b border-line">
                    <th scope="row" className="py-3 pr-3 font-semibold">
                      <TrackedLink
                        href={browseLink({ areaId: area.id, unitType: r.unitType }, [area])}
                        event="popular_search_clicked"
                        eventProps={{ label: r.en, source: "area_rents", area_id: area.id }}
                        className="text-ocean transition hover:text-ocean-deep"
                      >
                        <T en={r.en} vi={r.vi} />
                      </TrackedLink>
                    </th>
                    <td className="py-3 pr-3 font-semibold text-charcoal">{usd(r.mid)}</td>
                    <td className="py-3 pr-3 text-muted">{usd(r.low)}–{usd(r.high)}</td>
                    <td className="py-3 text-right text-muted">{r.homes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted">
              <T
                en="Monthly asking rents in US dollars, from the homes listed on this site now. The typical rent is the median."
                vi="Giá chào thuê mỗi tháng tính bằng đô la Mỹ, từ các căn đang đăng trên trang này. Giá phổ biến là giá trung vị."
              />
            </p>
          </>
        )}
      </div>
    </Section>
  );
}
