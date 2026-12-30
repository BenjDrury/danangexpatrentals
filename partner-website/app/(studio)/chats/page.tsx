import { requireStudioCompany } from "@/lib/auth";
import { listChats } from "@/lib/data/chats";
import { ChatsView } from "./ChatsView";

export default async function ChatsPage() {
  const session = await requireStudioCompany();
  return <ChatsView chats={await listChats(session.estateCompanyId)} />;
}
