import Link from "next/link";
import type { ReactNode } from "react";
import { T } from "@/components/T";
import { Section } from "./Section";

const TRUST_POINTS = [
  {
    title: <T en="Verified listings" vi="Tin đăng đã kiểm tra" />,
    body: (
      <T
        en="Every apartment we share has been checked for availability and basic accuracy."
        vi="Mỗi căn hộ chúng tôi giới thiệu đều đã được kiểm tra tình trạng còn trống và thông tin cơ bản."
      />
    ),
    icon: "1",
  },
  {
    title: <T en="Honest photos" vi="Hình ảnh thật" />,
    body: (
      <T
        en="You see the place as it is — not heavily staged marketing images."
        vi="Bạn thấy căn hộ đúng như thực tế — không phải ảnh quảng cáo chỉnh sửa quá đà."
      />
    ),
    icon: "2",
  },
  {
    title: <T en="Clear pricing" vi="Giá rõ ràng" />,
    body: (
      <T
        en="Monthly rent up front, with notes on deposits and utilities when we have them."
        vi="Giá thuê hàng tháng nêu rõ ngay từ đầu, kèm ghi chú về tiền cọc và chi phí điện nước khi có."
      />
    ),
    icon: "3",
  },
  {
    title: <T en="Local guidance" vi="Tư vấn từ người địa phương" />,
    body: (
      <T
        en="Neighbourhood advice from someone living in Da Nang and working with local agents."
        vi="Lời khuyên về khu vực từ người đang sống tại Đà Nẵng và làm việc với các môi giới địa phương."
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
  testimonials?: { quote: string; author: string }[];
};

export function SectionTrustTeaser({
  heading = <T en="What you can expect" vi="Bạn có thể trông đợi gì" />,
  description = (
    <T
      en="We shortlist real apartments and help you understand the area — so you can decide with less guesswork."
      vi="Chúng tôi chọn lọc những căn hộ thật và giúp bạn hiểu rõ khu vực — để bạn quyết định bớt phải đoán mò."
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
