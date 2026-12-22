import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublishToggle } from "@/components/admin/actions";
import { pageNumber, Pager, queryString, SearchForm, Table } from "@/components/admin/table";
import { EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { cellText, findResource, RESOURCES } from "@/lib/admin/resources";
import { CEFR_ORDER } from "@/lib/labels";
import { requireAdmin } from "@/server/auth/session";
import { breadcrumbs, listContent } from "@/server/services/admin/content";

type Search = { q?: string; parent?: string; level?: string; page?: string };

export default async function ContentListPage({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<Search> }) {
  await requireAdmin();
  const resource = findResource((await params).type);
  if (!resource) notFound();
  const { q, parent, level: rawLevel, page: rawPage } = await searchParams;
  const level = CEFR_ORDER.find((c) => c === rawLevel);
  const page = pageNumber(rawPage);
  const [{ rows, pages, total }, crumbs] = await Promise.all([listContent(resource, { q, parent, level, page }), breadcrumbs(resource, parent)]);
  const base = `/admin/content/${resource.slug}`;
  const child = resource.children?.[0];
  const showPlace = rows.some((r) => r.place);
  const countLabel = child ? RESOURCES[child].title : resource.exercises ? "სავარჯიშოები" : null;

  return (
    <>
      {crumbs.length > 0 && (
        <nav aria-label="მდებარეობა" className="mb-3 flex flex-wrap items-center gap-1 text-sm text-muted">
          {crumbs.map((c, i) => <span key={c.href} className="inline-flex items-center gap-1">{i > 0 && <ChevronRight className="size-4" aria-hidden />}{i === crumbs.length - 1 ? c.label : <Link href={c.href} className="text-primary underline-offset-4 hover:underline">{c.label}</Link>}</span>)}
        </nav>
      )}
      <PageHeader title={resource.title} action={<ButtonLink href={`${base}/new${queryString({ parent })}`}><Plus className="size-5" aria-hidden />{resource.one}: დამატება</ButtonLink>}>სულ {total}</PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <SearchForm q={q} hidden={{ parent, level }} />
        {resource.filterByLevel && <FilterLinks label="დონე" items={[{ href: `${base}${queryString({ q, parent })}`, label: "ყველა", active: !level }, ...CEFR_ORDER.map((c) => ({ href: `${base}${queryString({ q, parent, level: c })}`, label: c, active: level === c }))]} />}
      </div>
      {rows.length === 0 ? (
        <EmptyState title="არაფერი მოიძებნა">{q ? "სცადე სხვა საძიებო სიტყვა." : "ამ სიაში ჯერ არაფერია."}</EmptyState>
      ) : (
        <Table label={resource.title} head={[...resource.columns.map((c) => c.label), ...(showPlace ? ["სად არის"] : []), ...(countLabel ? [countLabel] : []), ...(resource.publishable ? ["სტატუსი"] : [])]}>
          {rows.map((row) => (
            <tr key={row.id}>
              {resource.columns.map((c, i) => (
                <td key={c.name} className={i === 0 ? "min-w-44 font-medium" : "text-muted"}>
                  {i === 0 ? <Link href={`${base}/${row.id}`} className="text-primary underline-offset-4 hover:underline">{cellText(resource, c.name, row[c.name])}</Link> : cellText(resource, c.name, row[c.name])}
                </td>
              ))}
              {showPlace && <td className="text-muted">{row.place}</td>}
              {countLabel && <td className="tabular-nums">{child ? <Link href={`/admin/content/${child}?parent=${row.id}`} className="text-primary underline-offset-4 hover:underline">{row.items} · ნახვა</Link> : row.items}</td>}
              {resource.publishable && <td><PublishToggle resource={resource.slug} id={row.id} published={Boolean(row.isPublished)} /></td>}
            </tr>
          ))}
        </Table>
      )}
      <Pager page={page} pages={pages} href={(n) => `${base}${queryString({ q, parent, level, page: n })}`} />
    </>
  );
}
