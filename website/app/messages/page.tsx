import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyChats } from "@/lib/renter/chats";
import { getRenter } from "@/lib/renter/session";
import { requireAdmin, viewedRenter } from "@/lib/renter/view-as";
import { buildPageMetadata } from "@/lib/seo";
import { Messages } from "./Messages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Messages",
  description: "Your chats with realtors.",
  path: "/messages",
  noIndex: true,
});

export default async function MessagesPage() {
  const viewing = await viewedRenter();
  const admin = !!(await requireAdmin());
  if (!viewing && !(await getRenter())) redirect(admin ? "/messages/view-as" : "/sign-in?next=/messages");
  return <Messages chats={await getMyChats()} viewing={viewing} admin={admin} />;
}
