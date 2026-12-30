"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { VIEW_AS_COOKIE } from "@/lib/renter/constants";
import { requireAdmin } from "@/lib/renter/view-as";

/** An admin starts looking at the renter pages as this renter, for up to 12 hours. */
export async function startViewAs(form: FormData): Promise<void> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!(await requireAdmin()) || !email || email.length > 200) redirect("/messages");
  (await cookies()).set(VIEW_AS_COOKIE, email, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/messages");
}

/** Only removes this browser's cookie. */
export async function stopViewAs(): Promise<void> {
  (await cookies()).delete(VIEW_AS_COOKIE);
  redirect("/messages/view-as");
}
