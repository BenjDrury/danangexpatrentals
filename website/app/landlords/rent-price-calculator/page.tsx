import { CalculatorPage } from "@/app/components/landlord/CalculatorPage";
import { PATHS, UI } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

export const revalidate = 3600;
export const metadata = landlordMetadata({
  locale: "en",
  title: UI.en.calcTitle,
  description: UI.en.calcSubtitle,
  vi: PATHS.vi.calc,
  en: PATHS.en.calc,
});

export default function Page() {
  return <CalculatorPage locale="en" />;
}
