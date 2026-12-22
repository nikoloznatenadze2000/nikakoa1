import { DeleteButton } from "@/components/admin/actions";
import { pageNumber, Pager, queryString, SearchForm, Table } from "@/components/admin/table";
import { UploadPanel } from "@/components/admin/upload-panel";
import { Badge, EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { formatDateTime } from "@/lib/admin/labels";
import { requireAdmin } from "@/server/auth/session";
import { listAudio } from "@/server/services/admin/audio";

const size = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} კბ` : `${(bytes / 1_000_000).toFixed(1)} მბ`);

export default async function AudioPage({ searchParams }: { searchParams: Promise<{ q?: string; source?: string; page?: string }> }) {
  await requireAdmin();
  const { q, source: raw, page: rawPage } = await searchParams;
  const source = raw === "TTS" || raw === "UPLOAD" ? raw : undefined;
  const page = pageNumber(rawPage);
  const { rows, pages, total } = await listAudio({ q, source, page });
  return (
    <div className="space-y-5">
      <PageHeader title="აუდიოფაილები">სულ {total}. ჩანაწერს მასალას მისივე ფორმიდან მიაბამ.</PageHeader>
      <UploadPanel />
      <div className="flex flex-wrap items-center gap-4">
        <SearchForm q={q} hidden={{ source }} />
        <FilterLinks label="წყარო" items={([["", "ყველა"], ["UPLOAD", "ატვირთული"], ["TTS", "სინთეზური"]] as const).map(([v, label]) => ({ href: `/admin/audio${queryString({ q, source: v })}`, label, active: (source ?? "") === v }))} />
      </div>
      {rows.length === 0 ? <EmptyState title="ჩანაწერი ვერ მოიძებნა" /> : (
        <Table label="აუდიოფაილები" head={["სახელი", "მოსმენა", "ზომა", "გამოყენება", "დამატებულია", ""]}>
          {rows.map((a) => (
            <tr key={a.id}>
              <td className="max-w-72 truncate font-medium" title={a.title}>{a.title || "უსახელო"}</td>
              <td><audio controls preload="none" src={a.url} className="h-10 w-60" aria-label={a.title} /></td>
              <td className="whitespace-nowrap tabular-nums">{size(a.sizeBytes)}</td>
              <td>{a.uses > 0 ? <Badge tone="good">{a.uses}</Badge> : <Badge>არ გამოიყენება</Badge>}</td>
              <td className="text-sm whitespace-nowrap text-muted">{formatDateTime(a.createdAt)}</td>
              <td>{a.uses === 0 && <DeleteButton path={`/api/admin/audio/${a.id}`} question={`წავშალო „${a.title}“?`} />}</td>
            </tr>
          ))}
        </Table>
      )}
      <Pager page={page} pages={pages} href={(n) => `/admin/audio${queryString({ q, source, page: n })}`} />
    </div>
  );
}
