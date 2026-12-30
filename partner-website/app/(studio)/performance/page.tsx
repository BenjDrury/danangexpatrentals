import { requireStudioCompany } from "@/lib/auth";
import { getAiQuestions, getPlatformDays } from "@/lib/data/platform-days";
import { PerformanceView } from "./PerformanceView";

/** The same totals for every realtor. */
export default async function PerformancePage() {
  await requireStudioCompany();
  const [days, ai] = await Promise.all([getPlatformDays(), getAiQuestions()]);
  return <PerformanceView days={days} ai={ai} />;
}
