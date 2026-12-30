/** Where a renter lands after signing in: a chat they came from, or their requests. Nothing else is accepted. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && /^\/messages(\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})?$/i.test(next) ? next : "/my-requests";
}
