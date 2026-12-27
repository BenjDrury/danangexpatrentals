import Image from "next/image";
import Link from "@/components/Link";
import type { ReactNode } from "react";
import { T } from "@/components/T";
import { Section } from "./Section";

export type NeighbourhoodGuide = {
  id: string;
  name: string;
  tagline: ReactNode;
  description: ReactNode;
  image: string;
  /** Canonical area path; falls back to `/areas/{id}`. */
  href?: string;
};

type SectionNeighbourhoodGuidesProps = {
  heading?: ReactNode;
  description?: ReactNode;
  guides: NeighbourhoodGuide[];
};

export function SectionNeighbourhoodGuides({
  heading = <T en="Neighbourhoods" vi="Khu vực" />,
  description = (
    <T
      en="A quick feel for the main areas — beach, cafés, city, or somewhere quieter."
      vi="Cảm nhận nhanh về các khu vực chính — biển, quán cà phê, trung tâm hay nơi yên tĩnh hơn."
    />
  ),
  guides,
}: SectionNeighbourhoodGuidesProps) {
  return (
    <Section bg="bg-sand/50">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-ocean">
          <T en="Where to stay" vi="Nên ở đâu" />
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {guides.map((guide) => (
          <Link
            key={guide.id}
            href={guide.href ?? `/areas/${guide.id}`}
            className="group overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_8px_30px_rgba(42,42,40,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(42,42,40,0.08)]"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-sand">
              <Image
                src={guide.image}
                alt={guide.name}
                fill
                className="object-cover transition duration-700 ease-soft group-hover:scale-[1.04]"
                sizes="(max-width: 640px) 100vw, 28rem"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/50 to-transparent p-4 pt-12">
                <p className="text-sm font-medium text-white/90">{guide.tagline}</p>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <h3 className="font-display text-xl font-semibold tracking-tight text-charcoal transition group-hover:text-ocean">
                {guide.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{guide.description}</p>
              <span className="mt-4 inline-flex text-sm font-semibold text-ocean">
                <T en="Explore area" vi="Xem khu vực" /> →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link
          href="/areas"
          className="inline-flex rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-charcoal transition hover:bg-foam"
        >
          <T en="Browse all neighbourhoods" vi="Xem tất cả khu vực" />
        </Link>
        <Link href="/moving-guide/neighbourhoods" className="text-sm font-semibold text-ocean transition hover:text-ocean-deep">
          <T en="Which area suits you? Rent, beach and noise compared →" vi="Khu nào hợp với bạn? So sánh giá thuê, biển và tiếng ồn →" />
        </Link>
      </div>
    </Section>
  );
}
