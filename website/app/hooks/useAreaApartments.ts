"use client";

import { useMemo } from "react";
import type { Apartment } from "types";
import { AMENITIES } from "@/lib/apartment-search-params";
import { mixPartners, sortByRelevance } from "@/lib/listing-score";
import type {
  AreaListFilters,
  UnitFilter,
} from "../components/area/FilterBar";

function bedroomToUnitFilter(bedrooms: number): UnitFilter {
  if (bedrooms === 0) return "studio";
  if (bedrooms === 1) return "1br";
  if (bedrooms === 2) return "2br";
  return "3br";
}

function matchesUnitFilter(apt: Apartment, filter: UnitFilter): boolean {
  if (filter === "all") return true;
  const aptUnit = bedroomToUnitFilter(apt.bedrooms);
  return aptUnit === filter;
}

function isFurnished(apt: Apartment): boolean {
  return apt.features.some(
    (f) => f.toLowerCase().includes("furnished") || f.toLowerCase() === "furnished"
  );
}

export function useAreaApartments(
  apartments: Apartment[],
  filters: AreaListFilters
): Apartment[] {
  return useMemo(() => {
    let list = apartments.filter((apt) => {
      if (filters.areaId && filters.areaId !== "all" && apt.area_id !== filters.areaId) return false;
      if (!matchesUnitFilter(apt, filters.unitType)) return false;
      if (
        filters.propertyType !== "all" &&
        apt.property_type !== filters.propertyType
      ) {
        return false;
      }
      if (filters.minPrice != null && apt.price < filters.minPrice) return false;
      if (filters.maxPrice != null && apt.price > filters.maxPrice) return false;
      if (filters.furnishedOnly && !isFurnished(apt)) return false;
      for (const a of AMENITIES) {
        if (filters.features.includes(a.key) && !apt.features.some((f) => f.toLowerCase() === a.label.toLowerCase())) return false;
      }
      if (filters.maxLeaseMonths != null) {
        // Only keep listings with a known min lease at or under what the renter will accept.
        if (
          apt.min_lease_months == null ||
          apt.min_lease_months > filters.maxLeaseMonths
        ) {
          return false;
        }
      }
      if (filters.maxDepositMonths != null) {
        // Only keep listings with a known deposit at or under the max.
        if (
          apt.deposit_months == null ||
          apt.deposit_months > filters.maxDepositMonths
        ) {
          return false;
        }
      }
      if (filters.utilities !== "all") {
        if (filters.utilities === "included_or_partial") {
          if (
            apt.utilities_included !== "included" &&
            apt.utilities_included !== "partial"
          ) {
            return false;
          }
        } else if (apt.utilities_included !== filters.utilities) {
          return false;
        }
      }
      return true;
    });

    const sort = filters.sort;
    if (sort === "recommended") {
      list = sortByRelevance(list);
    } else if (sort === "price_asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === "price_desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === "newest") {
      list = [...list].sort((a, b) => {
        const da = a.updated_at || a.created_at || "";
        const db = b.updated_at || b.created_at || "";
        return db.localeCompare(da);
      });
    }

    return mixPartners(list, sort === "recommended");
  }, [apartments, filters]);
}
