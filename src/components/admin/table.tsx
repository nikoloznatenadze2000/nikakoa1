import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui";

export function Table({ head, children, label }: { head: string[]; children: ReactNode; label: string }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-[15px]" aria-label={label}>
        <thead className="border-b border-line text-sm text-muted">
          <tr>{head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line [&_td]:px-4 [&_td]:py-2.5 [&_td]:align-middle">{children}</tbody>
      </table>
    </div>
  );
}

/** Plain GET form, so a search can be bookmarked and works without scripts. */
export function SearchForm({ q, hidden = {} }: { q?: string; hidden?: Record<string, string | undefined> }) {
  return (
    <form className="flex max-w-md flex-1 gap-2" role="search">
      {Object.entries(hidden).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />)}
      <Input name="q" type="search" defaultValue={q} placeholder="ძებნა" aria-label="ძებნა" />
      <Button type="submit" variant="secondary">მოძებნა</Button>
    </form>
  );
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null;
  const link = "inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-primary hover:bg-primary-soft";
  return (
    <nav aria-label="გვერდები" className="mt-4 flex items-center justify-center gap-3">
      {page > 1 ? <Link className={link} href={href(page - 1)}>წინა</Link> : null}
      <span className="text-muted tabular-nums">{page} / {pages}</span>
      {page < pages ? <Link className={link} href={href(page + 1)}>შემდეგი</Link> : null}
    </nav>
  );
}

export const pageNumber = (value: string | undefined) => Math.max(1, Math.trunc(Number(value)) || 1);

export function queryString(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, String(value));
  const text = params.toString();
  return text ? `?${text}` : "";
}
