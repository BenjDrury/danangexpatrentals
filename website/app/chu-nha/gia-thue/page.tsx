import { PricesIndex } from "@/app/components/landlord/PricePages";
import { PATHS, UI } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

export const revalidate = 3600;
export const metadata = landlordMetadata({
  locale: "vi",
  title: UI.vi.pricesIndexTitle,
  description: UI.vi.pricesIndexSub,
  vi: PATHS.vi.prices,
  en: PATHS.en.prices,
});

export default function Page() {
  return <PricesIndex locale="vi" />;
}
