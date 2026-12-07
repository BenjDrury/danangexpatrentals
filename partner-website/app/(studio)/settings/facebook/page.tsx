import { SettingsScreen } from "../SettingsScreen";

export default async function FacebookSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ fb?: string }>;
}) {
  const { fb } = await searchParams;
  return <SettingsScreen section="facebook" flash={fb?.trim() || null} />;
}
