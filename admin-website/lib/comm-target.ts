/** Who a message from the admin app goes to, so it can be added to their history. */
export type CommTarget =
  | { leadId: string }
  | { leadId?: undefined; companyId?: string; phone?: string | null; email?: string | null; name?: string | null };
