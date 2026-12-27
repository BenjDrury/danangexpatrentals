import Link from "@/components/Link";
import type { ReactNode } from "react";
import { T } from "@/components/T";
import { Section } from "./Section";

const TRUST_POINTS = [
  {
    title: <T en="Availability checks" vi="Kiểm tra còn trống" />,
    body: (
      <T
        en="Ask about a home and we confirm with the agent that it is still available."
        vi="Bạn hỏi về căn nào, chúng tôi xác nhận với môi giới xem căn đó còn trống không."
      />
    ),
    icon: "1",
  },
  {
    title: <T en="Listing photos" vi="Ảnh từ tin đăng" />,
    body: (
      <T
        en="Photos come from the agent’s or owner’s own post. View the place before you pay."
        vi="Ảnh lấy từ bài đăng của môi giới hoặc chủ nhà. Hãy xem nhà trước khi trả tiền."
      />
    ),
    icon: "2",
  },
  {
    title: <T en="Free for renters" vi="Miễn phí cho người thuê" />,
    body: (
      <T
        en="You pay us nothing. Rent, deposit and any agent fee go straight to the owner or agent."
        vi="Bạn không trả gì cho chúng tôi. Tiền thuê, tiền cọc và phí môi giới (nếu có) trả thẳng cho chủ nhà hoặc môi giới."
      />
    ),
    icon: "3",
  },
  {
    title: <T en="Area guides" vi="Hướng dẫn khu vực" />,
    body: (
      <T
        en="Typical rents for each area, taken from the homes on this site today."
        vi="Giá thuê phổ biến của từng khu, tính từ các căn đang có trên trang hôm nay."
      />
    ),
    icon: "4",
  },
];

type SectionTrustTeaserProps = {
  heading?: ReactNode;
  description?: ReactNode;
  linkHref?: string;
  linkLabel?: ReactNode;
};

export function SectionTrustTeaser({
  heading = <T en="What you can expect" vi="Bạn có thể trông đợi gì" />,
  description = (
    <T
      en="We find out if a home is still free and connect you with the agent. You decide after you have seen it."
      vi="Chúng tôi hỏi xem nhà còn trống không và kết nối bạn với môi giới. Bạn quyết định sau khi đã xem nhà."
    />
  ),
  linkHref = "/why-us",
  linkLabel = <T en="How we work" vi="Cách chúng tôi làm việc" />,
}: SectionTrustTeaserProps) {
  return (
    <Section bg="bg-white">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium text-ocean">
          <T en="Why it works" vi="Vì sao hiệu quả" />
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {TRUST_POINTS.map((point) => (
          <li
            key={point.icon}
            className="rounded-2xl border border-line bg-foam p-6 shadow-[0_6px_24px_rgba(42,42,40,0.03)]"
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-semibold text-white"
              style={{ backgroundColor: "#2f6f7e" }}
              aria-hidden
            >
              {point.icon}
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-charcoal">
              {point.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 text-center">
        <Link
          href={linkHref}
          className="inline-flex text-sm font-semibold text-ocean transition hover:text-ocean-deep"
        >
          {linkLabel} →
        </Link>
      </div>
    </Section>
  );
}
