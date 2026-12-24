import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ConfirmSignIn } from "./ConfirmSignIn";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Sign in",
    description: "Finish signing in to your requests.",
    path: "/sign-in/confirm",
    noIndex: true,
  }),
  referrer: "no-referrer",
};

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token_hash } = await searchParams;
  return <ConfirmSignIn token={typeof token_hash === "string" ? token_hash : ""} />;
}
