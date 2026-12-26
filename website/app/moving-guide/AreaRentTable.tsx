import Link from "@/components/Link";
import { T } from "@/components/T";
import { rentDate, type AreaRents } from "@/lib/area-rents";

export function AreaRentTable({ rents }: { rents: AreaRents }) {
  if (rents.rows.length === 0) return null;
  return (
    <div className="my-10">
      <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">
        <T en="Monthly asking rents by area" vi="Giá thuê đang rao theo khu vực (mỗi tháng)" />
      </h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand/60 text-muted">
            <tr>
              <th className="px-3 py-3 font-medium sm:px-5"><T en="Area" vi="Khu vực" /></th>
              <th className="px-3 py-3 font-medium"><T en="Studio" vi="Studio" /></th>
              <th className="px-3 py-3 font-medium"><T en="1 bedroom" vi="1 phòng ngủ" /></th>
              <th className="px-3 py-3 font-medium"><T en="2 bedrooms" vi="2 phòng ngủ" /></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {rents.rows.map((row) => (
              <tr key={row.path}>
                <th scope="row" className="px-3 py-3 font-medium text-charcoal sm:px-5">
                  <Link href={row.path} className="hover:text-ocean"><T en={row.name} vi={row.nameVi} /></Link>
                </th>
                {row.cells.map((c, i) => (
                  <td key={i} className="whitespace-nowrap px-3 py-3 tabular-nums text-charcoal">
                    {c ? <>{c.price} <span className="text-xs text-muted">({c.n})</span></> : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        <T
          en={`Median asking rent in Vietnamese dong, from listings live on Da Nang Expat Rentals on ${rentDate(rents.date)}. The number of listings is in brackets. These are advertised prices, not signed rents.`}
          vi={`Giá rao trung vị (VND) từ các tin đang đăng trên Da Nang Expat Rentals ngày ${rentDate(rents.date, "vi-VN")}. Số tin trong ngoặc. Đây là giá rao, không phải giá đã ký hợp đồng.`}
        />
      </p>
    </div>
  );
}
