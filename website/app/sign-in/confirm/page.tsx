import type { Metadata } from "next";
import { cookies } from "next/headers";
import { RENTER_ASKED_COOKIE } from "@/lib/renter/constants";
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
  // Mail scanners open links too and would use this one up. They never have this cookie, so only the browser
  // that asked is signed in right away; anywhere else the person presses a button.
  const askedHere = Boolean((await cookies()).get(RENTER_ASKED_COOKIE));
  return <ConfirmSignIn token={typeof token_hash === "string" ? token_hash : ""} auto={askedHere} />;
}
