import { redirect } from "next/navigation";

/** The alerts live at the top of the Leads page. */
export default function LeadAlertsSettingsPage() {
  redirect("/leads");
}
