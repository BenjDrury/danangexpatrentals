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

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Apartments</h1>
      <p className="page-lead">
        All listings in one place.
      </p>

      <ApartmentsList
        apartments={apartments}
        areaNames={areaNames}
      />
    </div>
  );
}
