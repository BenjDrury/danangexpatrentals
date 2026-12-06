import { GuidesIndex } from "@/app/components/landlord/GuidePages";
import { PATHS, UI } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

export const metadata = landlordMetadata({
  locale: "en",
  title: UI.en.guidesIndexTitle,
  description: UI.en.guidesIndexSub,
  vi: PATHS.vi.guides,
  en: PATHS.en.guides,
});

export default function Page() {
  return <GuidesIndex locale="en" />;
}
