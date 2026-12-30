import Image from "next/image";
import Link from "@/components/Link";
import type { GuideArticle, GuideBlock } from "@/app/lib/living-guide";
import { guideReadingMinutes, guideSectionId, guideSections } from "@/app/lib/living-guide";
import type { Apartment } from "types";
import { listingPriceLabel } from "types";
import { apartmentPath } from "@/lib/area-utils";
import { T } from "@/components/T";
import { GUIDE_AUTHOR } from "@/lib/seo";
import { getGuideVi, type GuideArticleVi } from "@/app/lib/living-guide.vi";
import { CtaButton } from "@/app/components/CtaButton";
import { Section } from "@/app/components/sections";
import { GUIDE_ANSWERS, RENTS_FIRST } from "@/app/lib/guide-answers";
import { AreaRentTable } from "@/app/moving-guide/AreaRentTable";
import type { AreaRents } from "@/lib/area-rents";
import { GuideFactsTable } from "@/app/moving-guide/GuideFactsTable";
import type { GuideFacts } from "@/lib/guide-facts";

/** Bilingual string: English always, Vietnamese when a translation exists. */
function V({ en, vi }: { en: string; vi?: string }) {
  return vi ? <T en={en} vi={vi} /> : <>{en}</>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type VB = any;

function PriceTable({
  title,
  rows,
  footnote,
  vb,
}: {
  title: string;
  rows: { item: string; price: string; note?: string }[];
  footnote?: string;
  vb?: VB;
}) {
  return (
    <div className="mt-10">
      <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl"><V en={title} vi={vb?.title} /></h2>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand/60 text-muted">
            <tr>
              <th className="px-4 py-3 font-medium sm:px-5"><T en="Item" vi="Hạng mục" /></th>
              <th className="px-4 py-3 font-medium sm:px-5"><T en="Typical price" vi="Giá thường gặp" /></th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell sm:px-5"><T en="Notes" vi="Ghi chú" /></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {rows.map((row, ri) => (
              <tr key={row.item}>
                <td className="px-4 py-3 text-charcoal sm:px-5">
                  <V en={row.item} vi={vb?.rows?.[ri]?.item} />
                  {row.note && (
                    <p className="mt-0.5 text-xs text-muted sm:hidden"><V en={row.note} vi={vb?.rows?.[ri]?.note} /></p>
                  )}
                </td>
                <td className="px-4 py-3 font-medium tabular-nums text-charcoal sm:px-5">
                  <V en={row.price} vi={vb?.rows?.[ri]?.price} />
                </td>
                <td className="hidden px-4 py-3 text-muted sm:table-cell sm:px-5">
                  {row.note ? <V en={row.note} vi={vb?.rows?.[ri]?.note} /> : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footnote && <p className="mt-3 text-sm text-muted"><V en={footnote} vi={vb?.footnote} /></p>}
    </div>
  );
}


function Icon({ name, className = "h-5 w-5" }: { name: "check" | "bulb" | "arrow" | "chevron" | "alert"; className?: string }) {
  const common = { className, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true };
  switch (name) {
    case "check":
      return (<svg {...common}><path d="M5 13l4 4L19 7" /></svg>);
    case "bulb":
      return (<svg {...common}><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z" /></svg>);
    case "arrow":
      return (<svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
    case "chevron":
      return (<svg {...common}><path d="M6 9l6 6 6-6" /></svg>);
    case "alert":
      return (<svg {...common}><path d="M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" /></svg>);
  }
}

function SectionTitle({ title, vi }: { title: string; vi?: string }) {
  const m = title.match(/^(\d+)\.\s+(.*)$/);
  const mv = vi?.match(/^(\d+)\.\s+(.*)$/);
  return (
    <h2 className="flex items-center gap-3 font-display text-xl font-semibold tracking-tight text-charcoal sm:text-2xl">
      {m ? (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ocean font-display text-base font-semibold text-white before:content-[attr(data-n)]" aria-hidden data-n={m[1]} />
      ) : (
        <span className="h-6 w-1.5 shrink-0 rounded-full bg-ocean" aria-hidden />
      )}
      <span><V en={m ? m[2] : title} vi={vi ? (mv ? mv[2] : vi) : undefined} /></span>
    </h2>
  );
}

function Block({ block, vb }: { block: GuideBlock; vb?: VB }) {
  switch (block.type) {
    case "intro":
      return (
        <p className="border-l-4 border-ocean/40 pl-5 text-lg leading-relaxed text-charcoal/80 sm:text-xl sm:leading-relaxed">
          <V en={block.text} vi={vb?.text} />
        </p>
      );
    case "paragraph":
      return (
        <div className="mt-12">
          {block.title && <SectionTitle title={block.title} vi={vb?.title} />}
          <p className={`text-base leading-[1.8] text-charcoal/75 ${block.title ? "mt-4" : ""}`}>
            <V en={block.text} vi={vb?.text} />
          </p>
          {block.href && (
            <p className="mt-4">
              <Link
                href={block.href}
                {...(block.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex items-center gap-2 rounded-full bg-ocean/10 px-4 py-2 text-sm font-semibold text-ocean transition hover:bg-ocean hover:text-white"
              >
                {block.linkLabel ? <V en={block.linkLabel} vi={vb?.linkLabel} /> : <T en="Learn more" vi="Xem thêm" />}
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </p>
          )}
        </div>
      );
    case "figure":
      return (
        <figure className="mt-10 overflow-hidden rounded-2xl bg-sand">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={block.src}
              alt={vb?.alt ?? block.alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 48rem"
            />
          </div>
          {block.caption && (
            <figcaption className="border-t border-line bg-white px-4 py-3 text-sm text-muted">
              <V en={block.caption} vi={vb?.caption} />
            </figcaption>
          )}
        </figure>
      );
    case "tour":
      return (
        <article className="mt-10 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_30px_rgba(42,42,40,0.04)]">
          <div className="relative aspect-[16/10] w-full bg-sand">
            <Image
              src={block.image.src}
              alt={vb?.image?.alt ?? block.image.alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 48rem"
            />
          </div>
          {block.image.credit ? (
            <p className="border-b border-line bg-sand/40 px-4 py-1.5 text-[11px] text-muted">
              {block.image.credit}
            </p>
          ) : null}
          <div className="p-5 sm:p-7">
            <p className="text-sm font-medium text-ocean"><T en="Example day" vi="Một ngày mẫu" /></p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-charcoal">
              <V en={block.title} vi={vb?.title} />
            </h2>
            <p className="mt-2 text-base leading-relaxed text-muted"><V en={block.tagline} vi={vb?.tagline} /></p>
            <p className="mt-4 text-sm text-charcoal">
              <span className="font-medium"><V en={block.duration} vi={vb?.duration} /></span>
              <span className="text-muted"> · </span>
              <span className="font-medium"><V en={block.cost} vi={vb?.cost} /></span>
            </p>
            <ol className="mt-5 space-y-3">
              {block.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-semibold text-white before:content-[attr(data-n)]"
                    style={{ backgroundColor: "#2f6f7e" }}
                    aria-hidden
                    data-n={i + 1}
                  />
                  <span className="pt-0.5"><V en={step} vi={vb?.steps?.[i]} /></span>
                </li>
              ))}
            </ol>
            {block.tip && (
              <p className="mt-5 rounded-xl bg-sand/50 px-4 py-3 text-sm leading-relaxed text-muted">
                <span className="font-medium text-charcoal"><T en="Tip. " vi="Mẹo. " /></span>
                <V en={block.tip} vi={vb?.tip} />
              </p>
            )}
            {block.href && (
              <p className="mt-5">
                <Link
                  href={block.href}
                  className="text-sm font-semibold text-ocean transition hover:text-ocean-deep"
                >
                  {block.linkLabel ? <V en={block.linkLabel} vi={vb?.linkLabel} /> : <T en="Learn more" vi="Xem thêm" />} →
                </Link>
              </p>
            )}
          </div>
        </article>
      );
    case "links":
      return (
        <div className="mt-10">
          <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">
            <V en={block.title} vi={vb?.title} />
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {block.items.map((item, ii) => (
              <li key={item.href + item.label}>
                <Link
                  href={item.href}
                  {...(item.external !== false
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex items-start justify-between gap-4 py-4 transition"
                >
                  <div>
                    <p className="font-medium text-charcoal transition group-hover:text-ocean">
                      <V en={item.label} vi={vb?.items?.[ii]?.label} />
                    </p>
                    {item.note && <p className="mt-1 text-sm text-muted"><V en={item.note} vi={vb?.items?.[ii]?.note} /></p>}
                  </div>
                  <span
                    aria-hidden
                    className="mt-0.5 shrink-0 text-muted transition group-hover:text-ocean"
                  >
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      );
    case "list":
      if (block.variant === "steps") {
        return (
          <div className="mt-12">
            <SectionTitle title={block.title} vi={vb?.title} />
            <ol className="mt-6 space-y-3">
              {block.items.map((item, i) => (
                <li key={item} className="flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-[0_6px_24px_rgba(42,42,40,0.04)]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ocean font-display text-sm font-semibold text-white before:content-[attr(data-n)]" aria-hidden data-n={i + 1} />
                  <span className="pt-1 text-base leading-relaxed text-charcoal/80"><V en={item} vi={vb?.items?.[i]} /></span>
                </li>
              ))}
            </ol>
          </div>
        );
      }
      return (
        <div className="mt-12">
          <SectionTitle title={block.title} vi={vb?.title} />
          <ul className="mt-5 space-y-3 rounded-2xl border border-line bg-white p-5 shadow-[0_6px_24px_rgba(42,42,40,0.04)] sm:p-6">
            {block.items.map((item, ii) => (
              <li key={item} className="flex gap-3 text-base leading-relaxed text-charcoal/80">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ocean/10 text-ocean">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                <span><V en={item} vi={vb?.items?.[ii]} /></span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "tips":
      return (
        <div className="mt-12 rounded-2xl border border-ocean/20 bg-ocean/5 p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ocean text-white">
              <Icon name="bulb" className="h-5 w-5" />
            </span>
            <h2 className="font-display text-lg font-semibold text-charcoal"><V en={block.title} vi={vb?.title} /></h2>
          </div>
          <ul className="mt-4 space-y-2.5">
            {block.items.map((item, ii) => (
              <li key={item} className="flex gap-3 text-base leading-relaxed text-charcoal/80">
                <Icon name="arrow" className="mt-1 h-4 w-4 shrink-0 text-ocean" />
                <span><V en={item} vi={vb?.items?.[ii]} /></span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "faq":
      return (
        <div className="mt-12">
          <SectionTitle title={block.title} vi={vb?.title} />
          <div className="mt-5 space-y-3">
            {block.items.map((item, ii) => (
              <details key={item.question} className="group rounded-2xl border border-line bg-white px-5 py-4 shadow-[0_6px_24px_rgba(42,42,40,0.04)] open:border-ocean/40 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-charcoal">
                  <span><V en={item.question} vi={vb?.items?.[ii]?.question} /></span>
                  <Icon name="chevron" className="h-5 w-5 shrink-0 text-ocean transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-base leading-relaxed text-charcoal/75"><V en={item.answer} vi={vb?.items?.[ii]?.answer} /></p>
              </details>
            ))}
          </div>
        </div>
      );
    case "compare":
      return (
        <div className="mt-12">
          <SectionTitle title={block.title} vi={vb?.title} />
          <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
            <table className={`w-full text-left text-sm ${block.columns.length > 2 ? "min-w-[36rem]" : ""}`}>
              <thead className="bg-sand/60 text-muted">
                <tr>
                  <td className="px-3 py-3 sm:px-5" />
                  {block.columns.map((c, ci) => (
                    <th key={c} scope="col" className="px-3 py-3 font-medium sm:px-5"><V en={c} vi={vb?.columns?.[ci]} /></th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-white align-top">
                {block.rows.map((row, ri) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-3 py-3 font-medium text-charcoal sm:px-5"><V en={row.label} vi={vb?.rows?.[ri]?.label} /></th>
                    {row.cells.map((c, ci) => (
                      <td key={c} className="px-3 py-3 leading-relaxed text-charcoal/80 sm:px-5"><V en={c} vi={vb?.rows?.[ri]?.cells?.[ci]} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case "prices":
      return <PriceTable title={block.title} rows={block.rows} footnote={block.footnote} vb={vb} />;
    default:
      return null;
  }
}

export function GuideArticleContent({
  article,
  related,
  platformAreas,
  listings,
  rents,
  facts,
}: {
  rents?: AreaRents;
  facts?: GuideFacts;
  article: GuideArticle;
  related: GuideArticle[];
  listings?: Apartment[];
  platformAreas?: { id: string; name: string; vibe?: string | null; href?: string }[];
}) {
  const vi: GuideArticleVi | undefined = getGuideVi(article.slug);
  const secVi = (id: string): string | undefined => {
    if (!vi) return undefined;
    const idx = article.blocks.findIndex(
      (b) => (b as { title?: string }).title && b.type !== "tour" && guideSectionId((b as { title: string }).title) === id,
    );
    return idx >= 0 ? (vi.blocks[idx] as { title?: string } | undefined)?.title : undefined;
  };
  const answer = GUIDE_ANSWERS[article.slug];
  const rentsFirst = RENTS_FIRST.includes(article.slug);
  return (
    <>
      <article>
      <header className="relative isolate flex min-h-[340px] items-end overflow-hidden bg-charcoal sm:min-h-[440px]">
        {article.heroImage && (
          <Image
            src={article.heroImage.src}
            alt={vi?.heroAlt ?? article.heroImage.alt}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover"
            style={{ objectPosition: article.heroImage.position ?? "50% 50%" }}
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal/90 via-charcoal/45 to-charcoal/10" aria-hidden />
        <div className="mx-auto w-full max-w-5xl px-5 pb-10 pt-32 sm:px-8 sm:pb-14">
          <Link
            href="/moving-guide"
            className="block text-sm font-medium text-white/80 transition hover:text-white"
          >
            ← <T en="Living in Da Nang" vi="Sống ở Đà Nẵng" />
          </Link>
          <p className="mt-5 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
            <V en={article.hubLabel} vi={vi?.hubLabel} />
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl text-balance">
            <V en={article.title} vi={vi?.title} />
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            <V en={article.summary} vi={vi?.summary} />
          </p>
          <p className="mt-5 text-sm text-white/75">
            <T en="By " vi="Tác giả: " />
            <Link href="/why-us" className="underline underline-offset-2 hover:text-white">{GUIDE_AUTHOR}</Link>
            <T en=", who runs this site" vi=", người điều hành trang này" />
            {" · "}
            <T en={`${guideReadingMinutes(article)} min read`} vi={`${guideReadingMinutes(article)} phút đọc`} />
            {article.published && article.published !== article.updated && (
              <>
                {" · "}
                <time dateTime={article.published}>
                  <T
                    en={`Published ${new Date(article.published).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}`}
                    vi={`Đăng ${new Date(article.published).toLocaleDateString("vi-VN", {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                    })}`}
                  />
                </time>
              </>
            )}
            {article.updated && (
              <>
                {" · "}
                <time dateTime={article.updated}>
                  <T
                    en={`Updated ${new Date(article.updated).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}`}
                    vi={`Cập nhật ${new Date(article.updated).toLocaleDateString("vi-VN", {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                    })}`}
                  />
                </time>
              </>
            )}
          </p>
        </div>
      </header>

      <Section bg="bg-foam" className="!pt-10 sm:!pt-14">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14">
          {guideSections(article.blocks).length >= 3 ? (
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <details className="group rounded-2xl border border-line bg-white px-5 py-4 lg:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between font-display text-sm font-semibold uppercase tracking-wide text-muted">
                  <T en="In this guide" vi="Trong bài viết này" />
                  <Icon name="chevron" className="h-4 w-4 transition group-open:rotate-180" />
                </summary>
                <ol className="mt-3 space-y-2 text-sm">
                  {guideSections(article.blocks).map((sec) => (
                    <li key={sec.id}>
                      <a href={`#${sec.id}`} className="text-charcoal/80 hover:text-ocean">
                        <V en={sec.title.replace(/^\d+\.\s+/, "")} vi={secVi(sec.id)?.replace(/^\d+\.\s+/, "")} />
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
              <nav
                aria-label="In this guide / Trong bài viết này"
                className="hidden rounded-2xl border border-line bg-white p-5 shadow-[0_6px_24px_rgba(42,42,40,0.04)] lg:block"
              >
                <p className="font-display text-sm font-semibold uppercase tracking-wide text-muted">
                  <T en="In this guide" vi="Trong bài viết này" />
                </p>
                <ol className="mt-3 space-y-2 text-sm">
                  {guideSections(article.blocks).map((sec, n) => (
                    <li key={sec.id} className="flex gap-2">
                      <span className="tabular-nums text-muted">{String(n + 1).padStart(2, "0")}</span>
                      <a href={`#${sec.id}`} className="text-charcoal/80 transition hover:text-ocean">
                        <V en={sec.title.replace(/^\d+\.\s+/, "")} vi={secVi(sec.id)?.replace(/^\d+\.\s+/, "")} />
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          ) : (
            <span className="hidden lg:block" />
          )}

          <div className="min-w-0 max-w-2xl">
            {answer && (
              <p className="mb-10 rounded-2xl border border-ocean/30 bg-white p-5 text-base leading-relaxed text-charcoal/85 sm:p-6">
                <T en={answer.en} vi={answer.vi} />
                {facts?.text.map((t) => (
                  <span key={t.en}>{" "}<T {...t} /></span>
                ))}
              </p>
            )}
            {facts && <GuideFactsTable facts={facts} />}
            {rents && rentsFirst && <AreaRentTable rents={rents} />}
            {article.blocks.map((block, i) => {
              const title = (block as { title?: string }).title;
              return (
                <div key={i} id={title ? guideSectionId(title) : undefined} className="scroll-mt-24">
                  <Block block={block} vb={vi?.blocks[i]} />
                </div>
              );
            })}

          {rents && !rentsFirst && <AreaRentTable rents={rents} />}

          {article.showListings && listings && listings.length > 0 && (
            <aside className="mt-14">
              <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">
                <T en="Latest apartment listings" vi="Tin căn hộ mới nhất" />
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-3">
                {listings.map((apt) => (
                  <li key={apt.id}>
                    <Link
                      href={apartmentPath(apt)}
                      className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:border-ocean"
                    >
                      {apt.main_image ? (
                        <Image
                          src={apt.main_image}
                          alt={apt.title}
                          width={400}
                          height={300}
                          sizes="(min-width: 640px) 240px, 100vw"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      ) : (
                        <div className="aspect-[4/3] w-full bg-sand" aria-hidden />
                      )}
                      <div className="p-3">
                        <p className="line-clamp-2 text-sm font-medium text-charcoal group-hover:text-ocean">
                          {apt.title}
                        </p>
                        <p className="mt-1 text-sm text-muted">{listingPriceLabel(apt)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4">
                <Link href="/apartments" className="text-sm font-semibold text-ocean hover:text-ocean-deep">
                  <T en="See all apartments →" vi="Xem tất cả căn hộ →" />
                </Link>
              </p>
            </aside>
          )}

          {platformAreas && platformAreas.length > 0 && (
            <aside className="mt-14">
              <h2 className="font-display text-xl font-semibold text-charcoal sm:text-2xl">
                <T en="All neighbourhoods on the site" vi="Tất cả khu vực trên website" />
              </h2>
              <p className="mt-2 text-sm text-muted">
                <T en="Full guides with rent snapshots, maps, and what’s nearby." vi="Cẩm nang đầy đủ với giá thuê tham khảo, bản đồ và tiện ích xung quanh." />
              </p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {platformAreas.map((area) => (
                  <li key={area.id}>
                    <Link
                      href={area.href ?? `/areas/${area.id}`}
                      className="group flex items-center justify-between gap-4 py-4 transition"
                    >
                      <div>
                        <p className="font-display text-base font-semibold text-charcoal transition group-hover:text-ocean">
                          {area.name}
                        </p>
                        {area.vibe?.trim() && (
                          <p className="mt-0.5 text-sm text-muted">{area.vibe.trim()}</p>
                        )}
                      </div>
                      <span aria-hidden className="text-muted transition group-hover:text-ocean">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4">
                <Link
                  href="/areas"
                  className="text-sm font-semibold text-ocean transition hover:text-ocean-deep"
                >
                  <T en="Browse all neighbourhood guides →" vi="Xem tất cả cẩm nang khu vực →" />
                </Link>
              </p>
            </aside>
          )}

          <aside className="mt-14 rounded-2xl border border-line bg-white px-6 py-8 text-center sm:px-8">
            <p className="font-display text-xl font-semibold text-charcoal">
              <T en="Looking for a place to stay?" vi="Bạn đang tìm nơi ở?" />
            </p>
            <p className="mt-2 text-muted">
              <T en="We’ll match you with apartments around how you actually want to live." vi="Chúng tôi sẽ gợi ý những căn hộ phù hợp với cách bạn thực sự muốn sống." />
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <CtaButton href="/contact" variant="primary">
                <T en="Get matched" vi="Nhờ chúng tôi tìm nhà" />
              </CtaButton>
              <CtaButton href="/apartments" variant="secondary">
                <T en="Browse apartments" vi="Xem căn hộ" />
              </CtaButton>
              <CtaButton href="/areas" variant="secondary">
                <T en="Browse neighbourhoods" vi="Xem các khu vực" />
              </CtaButton>
            </div>
          </aside>
          </div>
        </div>
      </Section>
      </article>

      {related.length > 0 && (
        <aside>
        <Section bg="bg-white" className="!py-12 sm:!py-16">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm font-medium text-ocean"><T en="More from the guide" vi="Thêm trong cẩm nang" /></p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-charcoal"><T en="Keep reading" vi="Đọc tiếp" /></h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/moving-guide/${item.slug}`}
                    className="group block h-full overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-[0_14px_44px_rgba(42,42,40,0.08)]"
                  >
                    <div className="relative aspect-[16/10] bg-sand">
                      {item.heroImage && (
                        <Image
                          src={item.heroImage.src}
                          alt={item.heroImage.alt}
                          fill
                          sizes="(min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition duration-500 group-hover:scale-[1.04]"
                          style={{ objectPosition: item.heroImage.position ?? "50% 50%" }}
                        />
                      )}
                    </div>
                    <div className="p-4">
                      <p className="font-display text-base font-semibold text-charcoal transition group-hover:text-ocean">
                        <V en={item.hubLabel} vi={getGuideVi(item.slug)?.hubLabel} />
                      </p>
                      <p className="mt-1 line-clamp-3 text-sm text-muted"><V en={item.summary} vi={getGuideVi(item.slug)?.summary} /></p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
        </aside>
      )}
    </>
  );
}
