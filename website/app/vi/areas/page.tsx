import { buildPageMetadata } from "@/lib/seo";

export { default } from "@/app/areas/page";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  lang: "vi",
  title: "Các khu vực ở Đà Nẵng: nên thuê nhà ở đâu",
  description:
    "Cẩm nang các khu vực Đà Nẵng và Hội An: An Thượng, Mỹ An, Sơn Trà, Hải Châu, Hòa Xuân. Giá thuê, không khí và kiểu người phù hợp với từng nơi.",
  path: "/areas",
});
