import { getAreaNames } from "@/lib/data";
import { getAdminApartments } from "@/lib/data/apartments";
import { ApartmentsList } from "./ApartmentsList";

export default async function AdminApartmentsPage() {
  const [apartments, areas] = await Promise.all([
    getAdminApartments(),
    getAreaNames(),
  ]);

  const areaNames: Record<string, string> = {};
  for (const a of areas) {
    areaNames[a.id] = a.name;
  }

  const waiting = apartments.filter((a) => a.status === "pending_review").length;
  const studioUrl = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Apartments</h1>
      <p className="page-lead">
        All listings in one place.
        {waiting ? ` ${waiting} ${waiting === 1 ? "is" : "are"} waiting for your approval, shown first.` : ""}
      </p>

      <ApartmentsList
        apartments={apartments}
        areaNames={areaNames}
        studioUrl={studioUrl}
      />
    </div>
  );
}
