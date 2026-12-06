import { LandlordHub } from "@/app/components/landlord/LandlordHub";
import { landlordJsonLd, hubMetadata } from "@/lib/landlord/page-helpers";

export const metadata = hubMetadata("en");

export default function Page() {
  return (
    <>
      {landlordJsonLd("en")}
      <LandlordHub locale="en" />
    </>
  );
}
