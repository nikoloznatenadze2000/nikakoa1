export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-xl font-bold ${className}`}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <path d="M16 1 31 16 16 31 1 16Z" fill="var(--saffron)" />
        <path d="M16 8 24 16 16 24 8 16Z" fill="var(--cloth)" />
        <circle cx="16" cy="16" r="2.6" fill="var(--saffron)" />
      </svg>
      LinguaPro
    </span>
  );
}
