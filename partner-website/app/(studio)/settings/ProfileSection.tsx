"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { capture } from "@/lib/analytics";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Button } from "@/components/ui";
import { saveMyProfile } from "./actions";

export type ProfileView = {
  userId: string;
  displayName: string;
  avatarUrl: string;
  phone: string;
  whatsapp: string;
  contactEmail: string;
  bio: string;
};

const input =
  "mt-1.5 block w-full rounded-quieter border border-line bg-foam/60 px-3.5 py-2.5 text-charcoal outline-none transition focus:border-ocean focus:ring-2 focus:ring-ocean/20";

export function ProfileSection({
  profile,
  companyFromProfile,
}: {
  profile: ProfileView;
  companyFromProfile: boolean | null;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(profile);
  const [asCompany, setAsCompany] = useState(companyFromProfile ?? false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (key: keyof ProfileView, value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function upload(file: File) {
    setError(null);
    setMessage(null);
    if (file.size > 5 * 1024 * 1024) return setError(t("profile.tooLarge"));
    setUploading(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    // Storage rules require the folder to be the user's own id.
    const path = `${profile.userId}/avatar-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { contentType: file.type || "image/jpeg" });
    setUploading(false);
    if (uploadError) return setError(uploadError.message);
    set("avatarUrl", supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl);
    setMessage(t("profile.photoReady"));
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    start(async () => {
      const r = await saveMyProfile(
        {
          display_name: form.displayName,
          avatar_url: form.avatarUrl,
          phone: form.phone,
          whatsapp: form.whatsapp,
          contact_email: form.contactEmail,
          bio: form.bio,
        },
        companyFromProfile === null ? undefined : asCompany,
      );
      if (r.error) return setError(r.error);
      setMessage(t("profile.saved"));
      capture("partner_profile_updated", { has_avatar: Boolean(form.avatarUrl) });
      router.refresh();
    });
  }

  const fields = [
    ["displayName", "profile.name", "text"],
    ["whatsapp", "profile.whatsapp", "tel"],
    ["phone", "profile.phone", "tel"],
    ["contactEmail", "profile.email", "email"],
  ] as const;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-charcoal">{t("profile.title")}</h2>
        <p className="mt-1 max-w-lg text-sm text-muted">{t("profile.intro")}</p>
      </div>
      <form onSubmit={save} className="space-y-4 rounded-soft border border-line/70 bg-white/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="h-16 w-16 overflow-hidden rounded-full border border-line bg-sand/40">
            {form.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
          <Button type="button" variant="secondary" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? t("profile.uploading") : t("profile.upload")}
          </Button>
          {form.avatarUrl ? (
            <button type="button" onClick={() => set("avatarUrl", "")} className="text-sm text-muted hover:text-coral-deep">
              {t("profile.remove")}
            </button>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label, type]) => (
            <label key={key} className="block text-sm font-medium text-charcoal">
              {t(label)}
              <input type={type} value={form[key]} onChange={(e) => set(key, e.target.value)} className={input} />
            </label>
          ))}
        </div>
        <label className="block text-sm font-medium text-charcoal">
          {t("profile.bio")}
          <textarea rows={3} maxLength={500} value={form.bio} onChange={(e) => set("bio", e.target.value)} className={input} />
        </label>
        {companyFromProfile !== null ? (
          <label className="flex items-start gap-3 rounded-quieter border border-line/70 bg-foam/60 p-3.5">
            <input
              type="checkbox"
              checked={asCompany}
              onChange={(e) => setAsCompany(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-ocean"
            />
            <span>
              <span className="block text-sm font-medium text-charcoal">{t("profile.asCompany")}</span>
              <span className="mt-0.5 block text-xs text-muted">{t("profile.asCompanyHint")}</span>
            </span>
          </label>
        ) : null}
        {error ? <p className="text-sm text-coral-deep" role="alert">{error}</p> : null}
        {message ? <p className="text-sm text-palm" role="status">{message}</p> : null}
        <Button type="submit" size="sm" disabled={pending || uploading}>
          {pending ? t("profile.saving") : t("profile.save")}
        </Button>
      </form>
    </section>
  );
}
