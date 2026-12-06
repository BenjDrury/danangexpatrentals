import Link from "next/link";
import { btnBase, btnSizes, btnVariants } from "./styles";

type Variant = keyof typeof btnVariants;
type Size = keyof typeof btnSizes;

type Common = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

type ButtonProps = Common &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
    /** Shows a spinner and disables the button while an action runs. */
    loading?: boolean;
  };

type LinkProps = Common & {
  href: string;
  type?: never;
  disabled?: boolean;
  loading?: never;
};

function Spinner() {
  return (
    <span
      aria-hidden
      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

function classes(variant: Variant, size: Size, className: string) {
  return `${btnBase} ${btnSizes[size]} ${btnVariants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  href,
  loading,
  ...rest
}: ButtonProps | LinkProps) {
  const cls = classes(variant, size, className);
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button
      className={cls}
      {...(rest as ButtonProps)}
      disabled={loading || (rest as ButtonProps).disabled}
      aria-busy={loading || undefined}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
