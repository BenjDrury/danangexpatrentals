import { T } from "@/components/T";
import { TrackedLink } from "../TrackedLink";

type GuideLink = {
  href: string;
  title: string;
  body: string;
  titleVi: string;
  bodyVi: string;
};

type ListingGuidesProps = {
  apartmentId: string;
  areaId?: string;
  areaName?: string;
  areaHref?: string;
};

function buildLinks(areaId?: string, areaName?: string, areaHref?: string): GuideLink[] {
  const links: GuideLink[] = [
    {
      href: "/moving-guide/cost-of-living",
      title: "Cost of living",
      body: "Food, transport, utilities, and monthly budget examples — so rent makes sense in context.",
      titleVi: "Chi phí sinh hoạt",
      bodyVi: "Ăn uống, đi lại, điện nước và ví dụ ngân sách hằng tháng — để bạn thấy giá thuê nhà nằm ở đâu trong tổng chi tiêu.",
    },
  ];

  if (areaId && areaName) {
    links.push({
      href: areaHref ?? `/areas/${areaId}`,
      title: `${areaName} guide`,
      body: "Rent snapshot, vibe, and what’s nearby in this neighbourhood.",
      titleVi: `Cẩm nang khu ${areaName}`,
      bodyVi: "Giá thuê tham khảo, không khí khu vực và những tiện ích xung quanh.",
    });
  } else {
    links.push({
      href: "/moving-guide/neighbourhoods",
      title: "Best areas",
      body: "Beach strips, café hubs, city centre, or quieter inland — how each area feels.",
      titleVi: "Khu vực nên ở",
      bodyVi: "Dải biển, khu nhiều quán cà phê, trung tâm hay khu yên tĩnh hơn trong nội địa — cảm nhận thực tế ở từng khu.",
    });
  }

  links.push(
    {
      href: "/apartments",
      title: "All apartments",
      body: "Browse verified homes across Da Nang — real photos and clear prices.",
      titleVi: "Tất cả căn hộ",
      bodyVi: "Xem các căn đã được xác minh khắp Đà Nẵng — ảnh thật, giá rõ ràng.",
    },
    {
      href: "/moving-guide/daily-life",
      title: "Daily life",
      body: "Beach mornings, café work days, example day tours, and settling-in logistics.",
      titleVi: "Cuộc sống hằng ngày",
      bodyVi: "Buổi sáng ở biển, ngày làm việc tại quán cà phê, lịch trình mẫu và những việc cần lo khi mới ổn định chỗ ở.",
    },
    {
      href: "/moving-guide/visas",
      title: "Visas & stays",
      body: "Practical orientation for short visits and longer stays while you plan housing.",
      titleVi: "Visa và thời gian lưu trú",
      bodyVi: "Hướng dẫn thực tế cho chuyến ngắn ngày và lưu trú dài hơn trong lúc bạn tìm nhà.",
    },
    {
      href: "/avoid-scams",
      title: "Avoid rental scams",
      body: "What to watch for when renting in Da Nang — and how we verify listings.",
      titleVi: "Tránh lừa đảo khi thuê nhà",
      bodyVi: "Những dấu hiệu cần lưu ý khi thuê nhà ở Đà Nẵng — và cách chúng tôi xác minh tin đăng.",
    },
  );

  return links;
}

/** Informational guide links below an apartment listing. */
export function ListingGuides({
  apartmentId,
  areaId,
  areaName,
  areaHref,
}: ListingGuidesProps) {
  const links = buildLinks(areaId, areaName, areaHref);

  return (
    <section className="w-full border-t border-line bg-sand/40 py-14 sm:py-16">
      <div className="content-band">
        <p className="text-sm font-medium text-ocean"><T en="While you’re looking" vi="Trong lúc bạn tìm nhà" /></p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en="Useful guides" vi="Cẩm nang hữu ích" />
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          <T en="Practical notes beyond this apartment — costs, neighbourhoods, and settling in." vi="Những lưu ý thực tế ngoài căn hộ này — chi phí, khu vực và cách ổn định cuộc sống." />
        </p>

        <ul className="mt-8 divide-y divide-line border-y border-line">
          {links.map((link) => (
            <li key={link.href}>
              <TrackedLink
                href={link.href}
                event="listing_guide_clicked"
                eventProps={{
                  apartment_id: apartmentId,
                  area_id: areaId,
                  guide: link.href,
                }}
                className="group flex items-center justify-between gap-4 py-5 transition"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-charcoal transition group-hover:text-ocean sm:text-lg">
                    <T en={link.title} vi={link.titleVi} />
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted"><T en={link.body} vi={link.bodyVi} /></p>
                </div>
                <span aria-hidden className="shrink-0 text-muted transition group-hover:text-ocean">
                  →
                </span>
              </TrackedLink>
            </li>
          ))}
        </ul>

        <p className="mt-6">
          <TrackedLink
            href="/moving-guide"
            event="listing_guide_clicked"
            eventProps={{
              apartment_id: apartmentId,
              area_id: areaId,
              guide: "/moving-guide",
            }}
            className="text-sm font-semibold text-ocean transition hover:text-ocean-deep"
          >
            <T en="Browse the full living guide →" vi="Xem toàn bộ cẩm nang định cư →" />
          </TrackedLink>
        </p>
      </div>
    </section>
  );
}
