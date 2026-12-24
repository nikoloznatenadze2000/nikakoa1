import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function PageHeader({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {children && <div className="mt-2 text-muted">{children}</div>}
      </div>
      {action}
    </header>
  );
}

export function Section({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const TONES = {
  neutral: "bg-sunken text-ink",
  primary: "bg-primary-soft text-primary",
  good: "bg-good-soft text-good",
  bad: "bg-bad-soft text-bad",
  saffron: "bg-saffron-soft text-saffron-ink",
} as const;

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-medium ${TONES[tone]}`}>{children}</span>;
}

export function ProgressBar({ value, max = 100, label, tone = "primary", size = "md" }: { value: number; max?: number; label: string; tone?: "primary" | "saffron" | "good"; size?: "md" | "lg" }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const fill = { primary: "bg-primary", saffron: "bg-saffron", good: "bg-good" }[tone];
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className={`${size === "lg" ? "h-4" : "h-2"} w-full overflow-hidden rounded-full bg-sunken`}>
      <div className={`h-full rounded-full transition-[width] duration-500 ${fill}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span aria-hidden className="cloth size-14 rotate-45 rounded-lg" />
      <h2 className="mt-3 text-lg font-bold">{title}</h2>
      {children && <p className="max-w-md text-muted">{children}</p>}
      {action}
    </div>
  );
}

export function Notice({ tone = "primary", children }: { tone?: "primary" | "bad" | "good" | "saffron"; children: ReactNode }) {
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={`rounded-[10px] px-4 py-3 text-[15px] ${TONES[tone]}`}>
      {children}
    </div>
  );
}

const CONTROL = "w-full rounded-[10px] border border-control bg-surface px-3 text-ink placeholder:text-muted";

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-sm text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-sm text-bad">{error}</span>}
    </label>
  );
}

export const Input = ({ className = "", ...props }: ComponentProps<"input">) => <input {...props} className={`${CONTROL} min-h-11 ${className}`} />;
export const Select = ({ className = "", ...props }: ComponentProps<"select">) => <select {...props} className={`${CONTROL} min-h-11 ${className}`} />;
export const Textarea = ({ className = "", ...props }: ComponentProps<"textarea">) => <textarea {...props} className={`${CONTROL} py-2.5 leading-relaxed ${className}`} />;

export function Checkbox({ label, ...props }: { label: string } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
      <input type="checkbox" {...props} className="size-5 shrink-0 accent-[var(--primary)]" />
      {label}
    </label>
  );
}

/** A row of links that filter the list below. */
export function FilterLinks({ label, items }: { label: string; items: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.href + item.label}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors ${item.active ? "bg-primary text-on-primary" : "bg-sunken text-ink hover:bg-primary-soft"}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
