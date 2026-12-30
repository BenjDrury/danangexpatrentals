import { requireStudioCompany } from "@/lib/auth";
import { listChats } from "@/lib/data/chats";
import { getLeadsForCompany } from "@/lib/data/leads";
import { ChatsView } from "./ChatsView";
import { OutsideChat } from "./OutsideChat";

export default async function ChatsPage() {
  const session = await requireStudioCompany();
  const [chats, leads] = await Promise.all([listChats(session.estateCompanyId), getLeadsForCompany(session.estateCompanyId)]);
  return (
    <ChatsView chats={chats}>
      <OutsideChat leads={leads} senderName={session.profile.display_name ?? null} readOnly={session.isAdmin} example={!chats.length} />
    </ChatsView>
  );
}
