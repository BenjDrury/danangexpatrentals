import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "./AdminNav";
import { SignOutButton } from "./SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await requireAdmin();
  if (!result) {
    redirect("/unauthorized");
  }

  return (
    <div className="studio-atmosphere relative min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-foam/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 pt-2.5 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <p className="font-display text-sm font-semibold text-charcoal">
              <span className="text-ocean">Admin</span>
              <span className="mx-1.5 text-line">·</span>
              <span className="text-muted">Da Nang Expat Rentals</span>
            </p>
            <div className="flex items-center gap-3">
              <span className="hidden max-w-[14rem] truncate text-xs text-muted sm:inline">
                {result.user.email}
              </span>
              <SignOutButton />
            </div>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
