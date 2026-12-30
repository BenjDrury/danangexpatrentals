import { RenterRequests } from "@/app/components/landlord/RenterRequests";
import { PATHS } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

export const revalidate = 900;
export const metadata = landlordMetadata({
  locale: "en",
  title: "Renters looking for a home in Da Nang now",
  description:
    "See what renters in Da Nang and Hoi An are looking for right now: area, move-in month, length of stay and price range. For realtors and owners.",
  vi: PATHS.vi.requests,
  en: PATHS.en.requests,
});

export default function Page() {
  return <RenterRequests locale="en" />;
}
