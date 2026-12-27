import { buildPageMetadata } from "@/lib/seo";

export { default } from "@/app/why-us/page";

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  lang: "vi",
  title: "Chúng tôi là ai và làm gì",
  description:
    "Trang web miễn phí cho người nước ngoài thuê nhà ở Đà Nẵng và Hội An, do Benji điều hành. Chúng tôi hỏi môi giới xem nhà còn trống không và kết nối hai bên.",
  path: "/why-us",
});
