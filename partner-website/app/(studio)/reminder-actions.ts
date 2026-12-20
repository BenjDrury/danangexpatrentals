"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { disableReminder, saveReminder } from "@/lib/data/reminders";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

export async function turnOnReminders(emailRaw: string, locale: string): Promise<{ error?: string }> {
  const session = await requirePartner();
  // An admin viewing a company must not subscribe on its behalf.
  if (!session || session.isAdmin) return { error: "Unauthorized." };
  const email = emailRaw.trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || isWhatsAppLoginEmail(email)) {
    return { error: locale === "vi" ? "Nhập email hợp lệ." : "Enter a valid email address." };
  }
  const result = await saveReminder(session.user.id, email, locale === "vi" ? "vi" : "en");
  if (result.error) return result;
  await captureServer("task_reminders_enabled", {}, session);
  revalidatePath("/");
  revalidatePath("/settings/reminders");
  return {};
}

export async function turnOffReminders(): Promise<{ error?: string }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  const result = await disableReminder({ userId: session.user.id });
  if (!result.error) {
    await captureServer("task_reminders_disabled", { source: "settings" }, session);
    revalidatePath("/");
    revalidatePath("/settings/reminders");
  }
  return result;
}
