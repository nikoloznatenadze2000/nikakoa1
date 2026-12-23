import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "saffron" | "good" | "bad";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-control bg-surface text-ink hover:bg-sunken",
  ghost: "text-primary hover:bg-primary-soft",
  danger: "border border-bad text-bad hover:bg-bad-soft",
  good: "bg-good text-surface hover:brightness-95",
  bad: "bg-bad text-surface hover:brightness-95",
  saffron: "bg-saffron text-[#2b1a00] hover:brightness-95",
};
const SIZES: Record<Size, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-4 text-[15px]",
  lg: "min-h-13 px-6 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-[10px] py-1.5 text-center font-semibold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

interface Look {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function Button({ variant, size, className, busy, disabled, children, ...props }: Look & ComponentProps<"button"> & { busy?: boolean }) {
  return (
    <button type="button" {...props} disabled={disabled || busy} aria-busy={busy || undefined} className={buttonClass(variant, size, className)}>
      {busy && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, children, ...props }: Look & ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={buttonClass(variant, size, className as string)}>
      {children}
    </Link>
  );
}
