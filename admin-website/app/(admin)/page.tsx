import Link from "next/link";
import {
  getApartmentsCount,
  getLeadsCount,
  getPartnerApplicationsCount,
} from "@/lib/data";

export default async function AdminDashboardPage() {
  const [leadsCount, partnerAppsCount, apartmentsCount] = await Promise.all([
    getLeadsCount(),
    getPartnerApplicationsCount(),
    getApartmentsCount(),
  ]);

  const cards = [
    { href: "/leads", label: "Leads", count: leadsCount, hint: "Renters asking for help" },
    { href: "/partner-applications", label: "Partner applications", count: partnerAppsCount, hint: "Agents & owners applying" },
    { href: "/apartments", label: "Apartments", count: apartmentsCount, hint: "Listings in the database" },
  ];

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Dashboard</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="surface group block px-5 py-5 transition hover:border-ocean/40 hover:bg-white"
          >
            <p className="text-sm font-medium text-muted">{c.label}</p>
            <p className="mt-1 font-display text-4xl font-semibold text-ocean">{c.count}</p>
            <p className="mt-1 text-sm text-muted">
              {c.hint}
              <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
            </p>
          </Link>
        ))}
      </div>

      <p className="mt-8 text-sm text-muted">
        Content:{" "}
        <Link href="/areas" className="font-medium text-ocean hover:underline">
          Areas
        </Link>
        {" · "}
        <Link href="/apartment-types" className="font-medium text-ocean hover:underline">
          Apartment types
        </Link>
      </p>
    </div>
  );
}
