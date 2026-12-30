import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { UUID_RE } from "@/lib/lead-service";
import { getMyChats } from "@/lib/renter/chats";
import { getRenter } from "@/lib/renter/session";
import { viewedRenter } from "@/lib/renter/view-as";
import { buildPageMetadata } from "@/lib/seo";
import { Messages } from "../Messages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Messages",
  description: "Your chats with realtors.",
  path: "/messages",
  noIndex: true,
});

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const viewing = await viewedRenter();
  if (!viewing && !(await getRenter())) redirect(`/sign-in?next=/messages/${id}`);
  const chats = await getMyChats();
  if (chats && !chats.some((c) => c.id === id)) redirect("/messages");
  return <Messages chats={chats} openId={id} viewing={viewing} />;
}
