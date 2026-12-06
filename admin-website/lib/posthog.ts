
const HOST = process.env.POSTHOG_API_HOST ?? "https://eu.posthog.com";
const PROJECT_ID = process.env.POSTHOG_PROJECT_ID ?? "232806";

export function posthogConfigured(): boolean {
  return Boolean(process.env.POSTHOG_PERSONAL_API_KEY);
}

/**
 * Runs a read-only HogQL query. Cached for 5 minutes so the admin pages stay fast
 * and PostHog's query API isn't hit on every navigation.
 */
export async function hogql<T extends unknown[] = unknown[]>(query: string): Promise<T[]> {
  const key = process.env.POSTHOG_PERSONAL_API_KEY;
  if (!key) throw new Error("POSTHOG_PERSONAL_API_KEY is not set");

  const res = await fetch(`${HOST}/api/projects/${PROJECT_ID}/query/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`PostHog query failed (${res.status})`);
  const json = (await res.json()) as { results?: T[] };
  return json.results ?? [];
}
