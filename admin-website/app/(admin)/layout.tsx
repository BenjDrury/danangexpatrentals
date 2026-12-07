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
      <header className="sticky top-0 z-30 border-b border-line/70 bg-foam/85 backdrop-blur-md lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 pt-2.5 sm:px-6 lg:flex-1 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-5 lg:px-3 lg:py-5">
          <p className="font-display text-sm font-semibold text-charcoal lg:px-3">
            <span className="text-ocean">Admin</span>
            <span className="mx-1.5 text-line lg:hidden">·</span>
            <span className="text-muted lg:block lg:text-xs">Da Nang Expat Rentals</span>
          </p>
          <div className="flex items-center gap-3 lg:order-last lg:mt-auto lg:flex-col lg:items-start lg:gap-2 lg:border-t lg:border-line/70 lg:px-3 lg:pt-4">
            <span className="hidden max-w-full truncate text-xs text-muted sm:inline">
              {result.user.email}
            </span>
            <SignOutButton />
          </div>
          <div className="w-full min-w-0">
            <AdminNav />
          </div>
        </div>
      </header>
      <div className="lg:pl-60">
        <main className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
