import Link from "@/components/Link";
import { T } from "@/components/T";
import { WHO_DOES_WHAT } from "../lib/how-it-works-content";

/** Table of who does each part of renting: us, the renter, or the landlord. */
export function WhoDoesWhat() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl"><T en="Who does what" vi="Ai làm việc gì" /></h2>
      <div className="mt-8 overflow-hidden rounded-soft border border-line bg-white">
        <table className="w-full text-left text-sm sm:text-base">
          <thead className="bg-sand/60 text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium sm:px-6"><T en="Step" vi="Bước" /></th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-6"><T en="Who" vi="Ai làm" /></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line align-top">
            {WHO_DOES_WHAT.map((r) => {
              const who = <T en={r.en.who} vi={r.vi.who} />;
              return (
                <tr key={r.en.step}>
                  <th scope="row" className="w-2/5 px-4 py-4 font-medium text-charcoal sm:px-6"><T en={r.en.step} vi={r.vi.step} /></th>
                  <td className="px-4 py-4 text-charcoal/80 sm:px-6">
                    {r.href ? <Link href={r.href} className="text-ocean underline underline-offset-4 hover:text-ocean-deep">{who}</Link> : who}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
