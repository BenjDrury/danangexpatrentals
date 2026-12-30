import { redirect } from "next/navigation";
import { requireStudioCompany } from "@/lib/auth";
import { groupAreaRequests } from "@/lib/area-requests";
import { listChats } from "@/lib/data/chats";
import { getLeadsForCompany } from "@/lib/data/leads";
import { ChatsView } from "../../ChatsView";

/** An email about an unread message goes out 20 seconds after it was sent. */
export const maxDuration = 60;

/** The first message to a renter from the Requests page. Nothing is saved before it is sent. */
export default async function NewChatPage({ params }: { params: Promise<{ personId: string }> }) {
  const session = await requireStudioCompany();
  const { personId } = await params;
  const [leads, chats] = await Promise.all([getLeadsForCompany(session.estateCompanyId), listChats(session.estateCompanyId)]);
  const request = groupAreaRequests(leads).find((r) => r.personId === personId);
  if (!request?.canChat) redirect("/leads");
  if (request.inChat) redirect("/chats");
  const { areas, asked, wanted, budget, moveDate, stay, closeHomes } = request;
  return <ChatsView chats={chats} draft={{ personId, areas, asked, wanted, budget, moveDate, stay, closeHomes }} readOnly={session.isAdmin} />;
}
