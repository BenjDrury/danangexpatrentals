import Link from "next/link";
import { getAnalytics } from "@/lib/analytics";
import { StatCard } from "@/components/AnalyticsCharts";
import {
  getApartmentsCount,
  getLeadsCount,
  getPartnerApplicationsCount,
} from "@/lib/data";

export default async function AdminDashboardPage() {
  const [leadsCount, partnerAppsCount, apartmentsCount, analytics] = await Promise.all([
    getLeadsCount(),
    getPartnerApplicationsCount(),
    getApartmentsCount(),
    getAnalytics(30),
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

      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-base font-semibold text-charcoal">Last 30 days</h2>
          <Link href="/analytics" className="text-sm font-medium text-ocean hover:underline">
            Full analytics →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {analytics.configured && !analytics.error ? (
            <StatCard label="Visitors" {...analytics.visitors} />
          ) : null}
          <StatCard label="Leads" {...analytics.leads} />
          <StatCard label="Partner applications" {...analytics.partnerApplications} />
          {analytics.configured && !analytics.error ? (
            <StatCard label="WhatsApp clicks" {...analytics.whatsappClicks} />
          ) : null}
        </div>
      </section>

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
