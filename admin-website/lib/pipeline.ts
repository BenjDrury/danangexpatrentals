/** Pipeline states. Customers (renters) and realtors each have their own; they never share a table. */

export const CUSTOMER_STATUSES = [
  { value: "open", label: "Open" },
  { value: "waiting_realtor", label: "Waiting for realtor" },
  { value: "closed", label: "Closed (rented)" },
  { value: "lost", label: "Lost" },
] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number]["value"];

/** "active" is the default when no realtor_status row exists. */
export const REALTOR_STATUSES = [
  { value: "active", label: "Active" },
  { value: "waiting_reply", label: "Waiting for reply" },
  /** They said yes to a login. Adds a "send_access" task (62-requested-access.sql). */
  { value: "requested_access", label: "Requested access" },
  { value: "login_offered", label: "Offered platform login" },
  { value: "logged_in", label: "Logged into platform" },
  { value: "lost", label: "Lost" },
] as const;
export type RealtorStatus = (typeof REALTOR_STATUSES)[number]["value"];

export const customerStatusLabel = (s: string | null | undefined) =>
  CUSTOMER_STATUSES.find((x) => x.value === s)?.label ?? "Open";
export const realtorStatusLabel = (s: string | null | undefined) =>
  REALTOR_STATUSES.find((x) => x.value === s)?.label ?? "Active";

/** Customers still in play: we keep their threads in the "active" inbox view. */
export const OPEN_CUSTOMER_STATUSES: readonly string[] = ["open", "waiting_realtor"];
export const isCustomerActive = (s: string | null | undefined) => OPEN_CUSTOMER_STATUSES.includes(s ?? "open");
export const isRealtorActive = (s: string | null | undefined) => (s ?? "active") !== "lost";
