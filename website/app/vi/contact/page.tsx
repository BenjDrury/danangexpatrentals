import { buildPageMetadata } from "@/lib/seo";

export { default } from "@/app/contact/page";

export const metadata = buildPageMetadata({
  lang: "vi",
  title: "Nhờ tìm căn hộ ở Đà Nẵng",
  description:
    "Cho chúng tôi biết ngân sách, khu vực và thời gian. Chúng tôi gửi email vài căn để xem trước và hỏi môi giới về những căn bạn thích. Miễn phí cho người thuê.",
  path: "/contact",
});
