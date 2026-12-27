import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { MORE_LANGS, isMoreLang } from "@/lib/i18n";

/** Korean, Russian, Chinese, French, German and Spanish addresses. Vietnamese has its own folder, app/vi. */
export function generateStaticParams() {
  return MORE_LANGS.map((lang) => ({ lang }));
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  if (!isMoreLang((await params).lang)) notFound();
  return children;
}
