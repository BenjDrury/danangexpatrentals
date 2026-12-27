import { buildPageMetadata } from "@/lib/seo";

export { default } from "@/app/page";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  lang: "vi",
  title: "Nhà và căn hộ cho thuê ở Đà Nẵng cho người nước ngoài",
  description:
    "Căn hộ và nhà cho thuê ở Đà Nẵng và Hội An cho người nước ngoài, từ môi giới và chủ nhà địa phương. Miễn phí cho người thuê.",
  path: "/",
});
