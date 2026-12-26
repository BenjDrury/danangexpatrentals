import { buildPageMetadata } from "@/lib/seo";

export { default } from "@/app/faq/page";

export const metadata = buildPageMetadata({
  lang: "vi",
  title: "Câu hỏi thường gặp khi thuê nhà ở Đà Nẵng",
  description:
    "Giải đáp về phí, thuê ngắn và dài hạn, đặt nhà từ xa, kiểm tra căn còn trống, khu vực và cách chúng tôi tìm nhà giúp bạn.",
  path: "/faq",
});
