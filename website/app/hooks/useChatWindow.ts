"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PHONE = "(max-width: 1023px)";

/**
 * How an open chat moves. It stays at the newest message while you are there, and never jumps while you read older
 * ones: then `below` says that something new came in. On a phone the chat fills the screen above the keyboard.
 * The same file is in both apps (website/app/hooks, partner-website/lib).
 */
export function useChatWindow(lastId: string | undefined) {
  const frame = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const [below, setBelow] = useState(false);

  const toEnd = useCallback(() => {
    atEnd.current = true;
    setBelow(false);
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, []);

  const onScroll = useCallback(() => {
    const el = list.current;
    if (!el) return;
    atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    if (atEnd.current) setBelow(false);
  }, []);

  useEffect(() => {
    if (lastId && !atEnd.current) setBelow(true);
  }, [lastId]);

  // New messages, a translation, a taller box to type in, the keyboard: all change one of these sizes.
  useEffect(() => {
    const sizes = new ResizeObserver(() => {
      if (atEnd.current) list.current?.scrollTo({ top: list.current.scrollHeight });
    });
    if (list.current) sizes.observe(list.current);
    if (content.current) sizes.observe(content.current);
    return () => sizes.disconnect();
  }, []);

  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    const view = window.visualViewport;
    const root = document.documentElement;
    const fit = () => {
      const el = frame.current;
      if (!el) return;
      root.style.overflow = phone.matches ? "hidden" : "";
      el.style.top = phone.matches && view ? `${view.offsetTop}px` : "";
      el.style.height = phone.matches && view ? `${view.height}px` : "";
    };
    fit();
    phone.addEventListener("change", fit);
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    return () => {
      root.style.overflow = "";
      phone.removeEventListener("change", fit);
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
    };
  }, []);

  return { frame, list, content, below, toEnd, onScroll };
}

/** The box to type in: as tall as the text, up to 160 px. Keeps an unsent text while this tab is open. */
export function useDraft(chatId: string) {
  const box = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const key = `chat-draft-${chatId}`;

  useEffect(() => {
    try {
      setText(sessionStorage.getItem(key) ?? "");
    } catch {
      // Storage is blocked: nothing to bring back.
    }
    if (window.matchMedia("(pointer: fine)").matches) box.current?.focus({ preventScroll: true });
  }, [key]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    // The border is not part of scrollHeight.
    const full = el.scrollHeight + el.offsetHeight - el.clientHeight;
    el.style.height = `${Math.min(full, 160)}px`;
    el.style.overflowY = full > 160 ? "auto" : "hidden";
  }, [text]);

  const change = useCallback(
    (next: string) => {
      setText(next);
      try {
        if (next) sessionStorage.setItem(key, next);
        else sessionStorage.removeItem(key);
      } catch {
        // Only kept until the page closes.
      }
    },
    [key],
  );
  return { box, text, setText: change };
}

export type Outgoing<E> = { id: string; body: string; createdAt: string; homeId: string | null; error?: E };

/** Shows a message at once and sends them one after the other. One that fails stays, with the reason. */
export function useOutbox<E>(send: (m: Outgoing<E>) => Promise<{ error?: E }>, reload: (done: () => void) => Promise<void>) {
  const [outbox, setOutbox] = useState<Outgoing<E>[]>([]);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const drop = useCallback((id: string) => setOutbox((all) => all.filter((m) => m.id !== id)), []);

  function add(body: string, homeId: string | null = null) {
    const m: Outgoing<E> = { id: `new-${crypto.randomUUID()}`, body: body.trim(), createdAt: new Date().toISOString(), homeId };
    setOutbox((all) => [...all, m]);
    queue.current = queue.current.then(async () => {
      const { error } = await send(m);
      if (error) setOutbox((all) => all.map((x) => (x.id === m.id ? { ...x, error } : x)));
      // The real message takes its place in the same moment.
      else await reload(() => drop(m.id));
    });
  }
  return { outbox, add, drop };
}
