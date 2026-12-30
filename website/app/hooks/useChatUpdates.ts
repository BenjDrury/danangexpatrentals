"use client";

import { createClient } from "@supabase/supabase-js";
import { useEffect, useRef } from "react";

/** In case the live connection drops. */
const FALLBACK_MS = 30_000;

/**
 * Calls onNews when something is written in one of these chats, when the tab comes back, and every 30 seconds
 * while it is visible. The live channel carries no text: the page loads messages through the login.
 */
export function useChatUpdates(topics: string[], onNews: () => void) {
  const latest = useRef(onNews);
  latest.current = onNews;
  const key = [...topics].sort().join(",");

  useEffect(() => {
    if (!key) return;
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "chat-updates" } },
    );
    for (const topic of key.split(",")) {
      client.channel(`chat:${topic}`).on("broadcast", { event: "new" }, () => latest.current()).subscribe();
    }
    return () => {
      void client.removeAllChannels();
    };
  }, [key]);

  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") latest.current();
    };
    const timer = setInterval(check, FALLBACK_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
}
