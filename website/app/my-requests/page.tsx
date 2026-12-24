import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyRequests } from "@/lib/renter/requests";
import { getRenter } from "@/lib/renter/session";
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
  const renter = await getRenter();
  if (!renter) redirect("/sign-in");
  return <MyRequests email={renter.email} requests={await getMyRequests()} />;
}
