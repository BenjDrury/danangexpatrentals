import { notFound } from "next/navigation";
import { requireStudioCompany } from "@/lib/auth";
import { getChat, listChats, listShareableHomes } from "@/lib/data/chats";
import { ChatsView } from "../ChatsView";

/** An email about an unread message goes out 20 seconds after it was sent. */
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireStudioCompany();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  // Not marked as read here: a prefetched page would count as read. The open chat does that itself.
  const [open, chats, homes] = await Promise.all([
    getChat(session.estateCompanyId, id, false),
    listChats(session.estateCompanyId),
    listShareableHomes(session.estateCompanyId),
  ]);
  if (!open) notFound();
  return <ChatsView chats={chats} open={open} homes={homes} readOnly={session.isAdmin} />;
}
