import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { getRenterChoices, requireAdmin } from "@/lib/renter/view-as";
import { RenterPicker } from "./RenterPicker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "View as a renter",
  description: "For admins.",
  path: "/messages/view-as",
  noIndex: true,
});

export default async function ViewAsPage() {
  if (!(await requireAdmin())) notFound();
  return <RenterPicker renters={await getRenterChoices()} />;
}
