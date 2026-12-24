import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getRenter } from "@/lib/renter/session";
import { buildPageMetadata } from "@/lib/seo";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign in",
  description: "Sign in to see the rental requests you sent us.",
  path: "/sign-in",
  noIndex: true,
});

export default async function SignInPage() {
  if (await getRenter()) redirect("/my-requests");
  return <SignInForm />;
}
