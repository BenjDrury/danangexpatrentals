"use client";

import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import { useTr } from "@/components/LangProvider";
import { useLang } from "@/components/useLang";
import type { Tr } from "@/lib/lang/translate";

/** Translates the text inside links and bold parts too, keeping the spaces around them. */
function translate(node: ReactNode, tr: Tr): ReactNode {
  if (typeof node === "string") {
    const [, before, text, after] = node.match(/^(\s*)([^]*?)(\s*)$/) ?? [];
    return text ? before + tr(text) + after : node;
  }
  if (Array.isArray(node)) return Children.map(node, (child) => translate(child, tr));
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children != null) {
    return cloneElement(node, undefined, translate(node.props.children, tr));
  }
  return node;
}

/**
 * Text in the visitor's language. The server HTML carries one language, chosen by the address, so search engines and
 * AI crawlers never read two run together. Vietnamese is given here; other languages come from the dictionaries in
 * lib/lang, looked up by the English text. For visitors who prefer Vietnamese on an English address it swaps in after
 * hydration; until then `html[lang="vi"]` keeps the English hidden (globals.css), so they don't see it flash.
 */
export function T({ en, vi }: { en: ReactNode; vi: ReactNode }) {
  const lang = useLang();
  const tr = useTr();
  if (lang === "vi") return <span lang="vi">{vi}</span>;
  return <span data-t>{lang === "en" ? en : translate(en, tr)}</span>;
}
