import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyChats } from "@/lib/renter/chats";
import { getMyRequests } from "@/lib/renter/requests";
import { getRenter } from "@/lib/renter/session";
import { viewedRenter } from "@/lib/renter/view-as";
import { buildPageMetadata } from "@/lib/seo";
import { MyRequests } from "./MyRequests";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "My requests",
  description: "The rental requests you sent us.",
  path: "/my-requests",
  noIndex: true,
});

export default async function MyRequestsPage() {
  const viewing = await viewedRenter();
  const email = viewing ?? (await getRenter())?.email;
  if (!email) redirect("/sign-in");
  const [requests, chats] = await Promise.all([getMyRequests(), getMyChats()]);
  return <MyRequests email={email} viewing={!!viewing} requests={requests} unread={(chats ?? []).reduce((n, c) => n + c.unread, 0)} />;
}
