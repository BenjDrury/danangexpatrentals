import { requireStudioCompany } from "@/lib/auth";
import { getPlatformDays } from "@/lib/data/platform-days";
import { PerformanceView } from "./PerformanceView";

/** The same totals for every realtor. */
export default async function PerformancePage() {
  await requireStudioCompany();
  return <PerformanceView days={await getPlatformDays()} />;
}
