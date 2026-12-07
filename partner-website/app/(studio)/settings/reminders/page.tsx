import { requireStudioCompany } from "@/lib/auth";
import { getReminderView } from "@/lib/data/reminders";
import { ReminderSettings } from "./ReminderSettings";

export default async function ReminderSettingsPage() {
  const session = await requireStudioCompany();
  return <ReminderSettings reminder={await getReminderView(session)} />;
}
