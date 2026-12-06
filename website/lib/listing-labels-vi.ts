import type { PropertyType, UtilitiesIncluded } from "types";

/** Vietnamese counterparts of the English label helpers in the `types` package. */

export function monthsOfRentVi(months: number): string {
  return `${months} tháng`;
}

export function propertyTypeLabelVi(type: PropertyType): string {
  switch (type) {
    case "apartment":
      return "Căn hộ";
    case "house":
      return "Nhà";
    case "villa":
      return "Biệt thự";
    case "serviced":
      return "Căn hộ dịch vụ";
  }
}

export function utilitiesIncludedLabelVi(value: UtilitiesIncluded): string {
  switch (value) {
    case "not_included":
      return "Không bao gồm";
    case "partial":
      return "Bao gồm một phần";
    case "included":
      return "Đã bao gồm";
  }
}

export function agencyFeeLabelVi(months: number): string {
  return months === 0 ? "Không có" : monthsOfRentVi(months);
}

export function formatDateVi(iso: string): string {
  return new Date(iso).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric", year: "numeric" });
}
