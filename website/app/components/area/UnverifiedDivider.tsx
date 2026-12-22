import type { Apartment } from "types";
import { T } from "@/components/T";

/** Partners come first, so this is where their listings end. False when there are none, or nothing after them. */
export function startsUnverified(list: Apartment[], index: number): boolean {
  return index > 0 && !!list[index - 1].from_partner && !list[index].from_partner;
}

/** A full-width line inside a listing grid. */
export function UnverifiedDivider() {
  return (
    <p className="col-span-full flex items-center gap-4 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
      <span className="max-w-[75%] text-center">
        <T
          en="The apartments below are from realtors who are not verified"
          vi="Các căn hộ bên dưới là của môi giới chưa được xác minh"
        />
      </span>
    </p>
  );
}
