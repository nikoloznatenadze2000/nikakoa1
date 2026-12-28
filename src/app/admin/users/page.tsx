import Link from "next/link";
import { pageNumber, Pager, queryString, SearchForm, Table } from "@/components/admin/table";
import { Badge, EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { formatDateTime } from "@/lib/admin/labels";
import { requireAdmin } from "@/server/auth/session";
import { listUsers } from "@/server/services/admin/users";

const SHOW = [["", "ყველა"], ["premium", "პრემიუმ"], ["admin", "ადმინები"], ["disabled", "შეჩერებული"]] as const;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string; page?: string }> }) {
  await requireAdmin();
  const { q, show = "", page: rawPage } = await searchParams;
  const page = pageNumber(rawPage);
  const { rows, pages, total } = await listUsers({ q, show, page });
  return (
    <>
      <PageHeader title="მომხმარებლები">სულ {total}</PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <SearchForm q={q} hidden={{ show }} />
        <FilterLinks label="ფილტრი" items={SHOW.map(([value, label]) => ({ href: `/admin/users${queryString({ q, show: value })}`, label, active: show === value }))} />
      </div>
      {rows.length === 0 ? <EmptyState title="მომხმარებელი ვერ მოიძებნა" /> : (
        <Table label="მომხმარებლები" head={["სახელი", "დონე", "XP", "გაკვეთილი", "გეგმა", "ბოლო ვიზიტი"]}>
          {rows.map((u) => (
            <tr key={u.id}>
              <td className="min-w-52"><Link href={`/admin/users/${u.id}`} className="font-medium text-primary underline-offset-4 hover:underline">{u.name}</Link><span className="block text-sm text-muted">{u.contact}</span></td>
              <td>{u.level}</td>
              <td className="tabular-nums">{u.xp}</td>
              <td className="tabular-nums">{u.lessons}</td>
              <td><span className="flex flex-wrap gap-1"><Badge tone={u.tier === "PREMIUM" ? "saffron" : "neutral"}>{u.tier === "PREMIUM" ? "პრემიუმ" : "უფასო"}</Badge>{u.role === "ADMIN" && <Badge tone="primary">ადმინი</Badge>}{!u.isActive && <Badge tone="bad">შეჩერებული</Badge>}</span></td>
              <td className="text-sm whitespace-nowrap text-muted">{u.lastSeenAt ? formatDateTime(u.lastSeenAt) : "ჯერ არ შემოსულა"}</td>
            </tr>
          ))}
        </Table>
      )}
      <Pager page={page} pages={pages} href={(n) => `/admin/users${queryString({ q, show, page: n })}`} />
    </>
  );
}
