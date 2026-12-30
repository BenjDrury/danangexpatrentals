import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/renter/next";
import { getRenter } from "@/lib/renter/session";
import { buildPageMetadata } from "@/lib/seo";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign in",
  description: "Sign in to see your rental requests and chat with realtors.",
  path: "/sign-in",
  noIndex: true,
});

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
  if (await getRenter()) redirect(next);
  return <SignInForm next={next} />;
}
