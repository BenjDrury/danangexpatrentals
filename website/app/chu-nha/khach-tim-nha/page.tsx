import { RenterRequests } from "@/app/components/landlord/RenterRequests";
import { PATHS } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

export const revalidate = 900;
export const metadata = landlordMetadata({
  locale: "vi",
  title: "Khách nước ngoài đang tìm nhà thuê ở Đà Nẵng",
  description:
    "Xem khách đang tìm thuê nhà ở khu vực nào tại Đà Nẵng và Hội An: tháng dọn vào, thời gian ở và mức giá. Dành cho môi giới và chủ nhà.",
  vi: PATHS.vi.requests,
  en: PATHS.en.requests,
});

export default function Page() {
  return <RenterRequests locale="vi" />;
}
