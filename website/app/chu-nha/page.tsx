import { LandlordHub } from "@/app/components/landlord/LandlordHub";
import { landlordJsonLd, hubMetadata } from "@/lib/landlord/page-helpers";

export const metadata = hubMetadata("vi");

export default function Page() {
  return (
    <>
      {landlordJsonLd("vi")}
      <LandlordHub locale="vi" />
    </>
  );
}
