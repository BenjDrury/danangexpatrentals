import Link from "@/components/Link";
import { T } from "@/components/T";
import type { GuideFacts } from "@/lib/guide-facts";

export function GuideFactsTable({ facts }: { facts: GuideFacts }) {
  if (facts.rows.length === 0) return null;
  return (
    <div className="my-10">
      <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">
        <T {...facts.title} />
      </h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand/60 text-muted">
            <tr>
              {facts.head.map((h) => (
                <th key={h.en} scope="col" className="px-3 py-3 font-medium first:sm:px-5"><T {...h} /></th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {facts.rows.map((row) => (
              <tr key={row.label.en}>
                <th scope="row" className="px-3 py-3 font-medium text-charcoal sm:px-5">
                  {row.href ? (
                    <Link href={row.href} className="text-ocean underline-offset-2 hover:underline"><T {...row.label} /></Link>
                  ) : (
                    <T {...row.label} />
                  )}
                </th>
                {row.cells.map((c, i) => (
                  <td key={i} className="whitespace-nowrap px-3 py-3 tabular-nums text-charcoal"><T {...c} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted"><T {...facts.note} /></p>
    </div>
  );
}
