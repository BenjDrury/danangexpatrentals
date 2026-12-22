import type { EmailSettings } from "@/lib/email-settings";

/** Emails the inbox offers to turn on, plus "address" when there is nowhere to send them. */
export type AskKey = "own" | "similar" | "tasks" | "address";

export const EMAIL_KEYS = ["own", "similar", "tasks"] as const;

const ASK_AGAIN_MS = 7 * 24 * 60 * 60 * 1000;
const storageKey = (key: AskKey) => `ps_email_no_${key}`;

/** They said no: ask again in a week. Remembered per browser. */
export function rememberNo(key: AskKey) {
  try {
    window.localStorage.setItem(storageKey(key), String(Date.now()));
  } catch {}
}

/** Switching an email off counts as a no, so the inbox does not ask about it straight away. */
export function rememberOff(settings: EmailSettings) {
  for (const key of EMAIL_KEYS) if (settings[key] === false) rememberNo(key);
}

export function saidNoRecently(key: AskKey): boolean {
  try {
    return Date.now() - Number(window.localStorage.getItem(storageKey(key)) ?? 0) < ASK_AGAIN_MS;
  } catch {
    return false;
  }
}
