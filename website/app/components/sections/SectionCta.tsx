import Link from "@/components/Link";
import { T } from "@/components/T";
import { CtaButton } from "../CtaButton";
import { Section } from "./Section";

type SectionCtaProps = {
  bg: string;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  primaryCta: { href: string; label: React.ReactNode };
  secondaryCta?: { href: string; label: React.ReactNode };
  /** Optional WhatsApp link shown under the main buttons */
  whatsapp?: { href: string; label?: React.ReactNode };
  /** Subtle link for agents / owners */
  partnersHref?: string;
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function SectionCta({
  bg,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  whatsapp,
  partnersHref,
}: SectionCtaProps) {
  return (
    <Section bg={bg}>
      <div className="rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-[0_10px_40px_rgba(42,42,40,0.05)] sm:px-10 sm:py-14">
        <p className="text-sm font-medium text-ocean">
          <T en="Free matching" vi="Tư vấn miễn phí" />
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl text-balance">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-muted">{subtitle}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <CtaButton href={primaryCta.href} variant="primary">
            {primaryCta.label}
          </CtaButton>
          {secondaryCta && (
            <CtaButton href={secondaryCta.href} variant="secondary">
              {secondaryCta.label}
            </CtaButton>
          )}
        </div>
        {whatsapp && (
          <p className="mt-6 text-sm text-muted">
            <T en="Prefer to chat?" vi="Muốn nhắn tin?" />{" "}
            <Link
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-ocean transition hover:text-ocean-deep"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              {whatsapp.label ?? <T en="Message on WhatsApp" vi="Nhắn tin qua WhatsApp" />}
            </Link>
          </p>
        )}
        {partnersHref && (
          <p className="mt-4 text-xs text-muted/80">
            <T en="Agent or owner?" vi="Môi giới hoặc chủ nhà?" />{" "}
            <Link href={partnersHref} className="underline decoration-line underline-offset-2 transition hover:text-charcoal">
              <T en="Work with us" vi="Hợp tác cùng chúng tôi" />
            </Link>
          </p>
        )}
      </div>
    </Section>
  );
}
