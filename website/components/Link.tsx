"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocalPath } from "./useLang";

/** next/link that stays in the visitor's language: on a /vi page, links go to /vi pages where they exist. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const local = useLocalPath();
  return <NextLink href={typeof href === "string" ? local(href) : href} {...props} />;
}
