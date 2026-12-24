/**
 * Keeps the last browser console lines in memory so a realtor's feedback can include them.
 * Nothing leaves the browser until they send feedback.
 */
const MAX_LINES = 60;
const MAX_LINE = 500;
/** Matches the limit in supabase/69-studio-feedback.sql. */
export const MAX_LOG_CHARS = 16000;

const lines: string[] = [];
let installed = false;

/** Login keys must never end up in a feedback message. */
export function redact(text: string): string {
  return text
    .replace(/eyJ[\w-]{8,}\.[\w-]+(\.[\w-]*)?/g, "[token]")
    .replace(/\b(sb_(?:secret|publishable)_|ph[cx]_)\w+/g, "$1[hidden]")
    .replace(/(bearer\s+)[^\s"',]+/gi, "$1[hidden]")
    .replace(/((?:token|password|secret|api_?key)[\w-]*["']?\s*[=:]\s*["']?)[^\s"'&,}]+/gi, "$1[hidden]")
    // Only the login code in a link: "code: PGRST116" in an error is what we need to see.
    .replace(/([?&]code=)[^\s"'&]+/gi, "$1[hidden]");
}

function toText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.stack || `${value.name}: ${value.message}`;
  if (typeof Node !== "undefined" && value instanceof Node) return `<${value.nodeName.toLowerCase()}>`;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function add(level: string, args: unknown[]) {
  try {
    // Our analytics script talks a lot in debug mode and would push out the lines that matter.
    if (typeof args[0] === "string" && args[0].startsWith("[PostHog")) return;
    const text = redact(args.map(toText).join(" ")).slice(0, MAX_LINE);
    lines.push(`${new Date().toISOString().slice(11, 19)} ${level} ${text}`);
    if (lines.length > MAX_LINES) lines.shift();
  } catch {
    /* logging must never break the page */
  }
}

export function installConsoleLog(): void {
  if (installed || typeof window === "undefined") return;
  installed = true;
  for (const level of ["log", "info", "warn", "error"] as const) {
    const original = console[level];
    console[level] = (...args: unknown[]) => {
      add(level, args);
      original.apply(console, args);
    };
  }
  window.addEventListener("error", (e) => add("uncaught", [e.error ?? e.message]));
  window.addEventListener("unhandledrejection", (e) => add("unhandled", [e.reason]));
}

/** The newest lines that fit, oldest first. */
export function recentConsoleLog(): string {
  const kept: string[] = [];
  let size = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    size += lines[i].length + 1;
    if (size > MAX_LOG_CHARS) break;
    kept.unshift(lines[i]);
  }
  return kept.join("\n");
}
