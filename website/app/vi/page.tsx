import { buildPageMetadata } from "@/lib/seo";

export { default } from "@/app/page";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  lang: "vi",
  title: "Tìm nhà và căn hộ cho thuê tại Đà Nẵng",
  description:
    "Căn hộ và nhà cho thuê tại Đà Nẵng và Hội An từ môi giới và chủ nhà địa phương, kèm cẩm nang khu vực. Miễn phí cho người thuê, trả lời trong 24 giờ.",
  path: "/",
});
