import type { PostHog } from "posthog-js";

type Task = (posthog: PostHog, waited: boolean) => void;

let client: PostHog | null = null;
let expected = false;
let waiting: Task[] = [];

function run(task: Task, posthog: PostHog, waited: boolean) {
  try {
    task(posthog, waited);
  } catch {
    /* never break the page for analytics */
  }
}

/** Use PostHog now, or as soon as it has loaded. Does nothing when it is not set up. */
export function withPostHog(task: Task): void {
  if (client) run(task, client, false);
  else if (expected) waiting.push(task);
}

/**
 * PostHog is about a quarter of our JavaScript and no visitor waits for it, so it loads after the page:
 * once everything is in, at the first tap or key press, or after three seconds, whichever comes first.
 */
export function loadPostHogWhenIdle(init: (posthog: PostHog) => void): void {
  if (typeof window === "undefined") return;
  expected = true;
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    import("posthog-js")
      .then(({ default: posthog }) => {
        init(posthog);
        client = posthog;
        const tasks = waiting;
        waiting = [];
        tasks.forEach((task) => run(task, posthog, true));
      })
      .catch(() => {
        expected = false;
        waiting = [];
      });
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, start, { once: true, passive: true });
  window.setTimeout(start, 3000);
}
