import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/content-form";
import { PageHeader } from "@/components/ui";
import { findResource } from "@/lib/admin/resources";
import { requireAdmin } from "@/server/auth/session";
import { refOptions } from "@/server/services/admin/content";

export default async function NewContentPage({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ parent?: string }> }) {
  await requireAdmin();
  const resource = findResource((await params).type);
  if (!resource) notFound();
  const { parent } = await searchParams;
  return (
    <div className="max-w-4xl">
      <PageHeader title={`ახალი: ${resource.one}`}>{resource.exercises && "შენახვის შემდეგ დაამატებ სავარჯიშოებს და გამოაქვეყნებ."}</PageHeader>
      <ContentForm resource={resource.slug} options={await refOptions(resource)} defaults={parent && resource.parent ? { [resource.parent.field]: parent } : undefined} backHref={`/admin/content/${resource.slug}${parent ? `?parent=${parent}` : ""}`} />
    </div>
  );
}
