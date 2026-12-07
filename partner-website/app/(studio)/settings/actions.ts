"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import {
  addCompanyFacebookGroupUrl,
  removeCompanyFacebookGroup,
  type FacebookGroupOption,
} from "@/lib/data/facebook-groups";
import { disconnectCompanyIntegration } from "@/lib/data/integrations";
import {
  setCompanyShowOnSite,
  stopUsingProfileAsCompany,
  updateEstateCompany,
  useProfileAsCompany as copyProfileToCompany,
} from "@/lib/data/company";
import { updatePartnerProfile, type PartnerProfileUpdate } from "@/lib/data/profile";
import { createPartnerInvite, revokePartnerInvite } from "@/lib/data/team";

export async function saveCompanySettings(input: {
  name: string;
  logoUrl?: string;
  contactPhone?: string;
  contactWhatsapp?: string;
  contactEmail?: string;
}): Promise<{ error?: string; ok?: boolean }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await updateEstateCompany(session.estateCompanyId, {
    name: input.name,
    logoUrl: input.logoUrl ?? "",
    contactPhone: input.contactPhone ?? "",
    contactWhatsapp: input.contactWhatsapp ?? "",
    contactEmail: input.contactEmail ?? "",
  });
  if (result.error) return { error: result.error };
  // Editing the company directly wins over following someone's profile.
  await stopUsingProfileAsCompany(session.estateCompanyId);

  await captureServer(
    "partner_company_updated",
    {
      has_name: Boolean(input.name.trim()),
      has_logo: Boolean(input.logoUrl?.trim()),
      has_phone: Boolean(input.contactPhone?.trim()),
      has_whatsapp: Boolean(input.contactWhatsapp?.trim()),
      has_contact_email: Boolean(input.contactEmail?.trim()),
    },
    session,
  );

  revalidatePath("/settings", "layout");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function disconnectFacebook(): Promise<{ error?: string; ok?: boolean }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await disconnectCompanyIntegration(session.estateCompanyId, "facebook");
  if (result.error) return { error: result.error };

  await captureServer("facebook_integration_disconnected", {}, session);

  revalidatePath("/settings", "layout");
  return { ok: true };
}

export async function addFacebookGroup(
  url: string,
): Promise<{ error?: string; ok?: boolean; group?: FacebookGroupOption }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await addCompanyFacebookGroupUrl(url);
  if (result.error) return { error: result.error };

  await captureServer("facebook_group_added", {}, session);

  revalidatePath("/settings", "layout");
  revalidatePath("/listings", "layout");
  return { ok: true, group: result.group };
}

export async function removeFacebookGroup(
  linkId: string,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await removeCompanyFacebookGroup(linkId);
  if (result.error) return { error: result.error };

  await captureServer("facebook_group_removed", {}, session);

  revalidatePath("/settings", "layout");
  return { ok: true };
}

export async function inviteTeamMember(
  email: string,
): Promise<{
  error?: string;
  inviteUrl?: string;
  loginUrl?: string;
  token?: string;
  emailed?: boolean;
  emailError?: string;
}> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await createPartnerInvite(email);
  if (result.error) return { error: result.error };

  await captureServer("team_member_invited", {
    emailed: Boolean(result.emailed),
  }, session);

  revalidatePath("/settings", "layout");
  return {
    inviteUrl: result.inviteUrl,
    loginUrl: result.loginUrl,
    token: result.invite?.token,
    emailed: result.emailed,
    emailError: result.emailError,
  };
}

export async function revokeTeamInvite(
  inviteId: string,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await revokePartnerInvite(inviteId);
  if (result.error) return { error: result.error };

  await captureServer("team_invite_revoked", {}, session);

  revalidatePath("/settings", "layout");
  return { ok: true };
}

export async function saveMyProfile(
  input: PartnerProfileUpdate,
  /** Leave undefined when the option is not offered. */
  asCompany?: boolean,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  // An admin viewing a company must never put their own profile on it.
  const link = session.isAdmin ? undefined : asCompany;
  const name = input.display_name?.trim() ?? "";
  if (link && (!name || name.length > 120)) {
    return { error: "Add your name (up to 120 characters) to use it as the company name." };
  }
  // Always the signed-in user's own row; RLS enforces the same.
  const result = await updatePartnerProfile(session.user.id, input);
  if (result.error) return { error: result.error };
  if (link) {
    const copied = await copyProfileToCompany(session.estateCompanyId, session.user.id, input);
    if (copied.error) return { error: copied.error };
  } else if (link === false) {
    await stopUsingProfileAsCompany(session.estateCompanyId, session.user.id);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveShowOnSite(show: boolean): Promise<{ error?: string; ok?: boolean }> {
  const session = await requirePartner();
  if (!session?.isAdmin) return { error: "Unauthorized." };
  const result = await setCompanyShowOnSite(session.estateCompanyId, show);
  if (result.error) return { error: result.error };
  revalidatePath("/settings", "layout");
  return { ok: true };
}
