"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, Field as Labeled, Input, Notice, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { RESOURCES, type Field, type ResourceSlug } from "@/lib/admin/resources";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { AudioField } from "./audio-field";

type Rows = Record<string, string>[];
type Value = string | boolean | Rows;
type Options = Record<string, [string, string][]>;

function initialValue(field: Field): Value {
  if (field.type === "checkbox") return field.initial ?? false;
  if (field.type === "number") return String(field.initial);
  if (field.type === "rows") return [];
  if (field.type === "select" && field.required) return field.options[0]![0];
  return "";
}

const isWide = (f: Field) => f.type === "textarea" || f.type === "rows" || f.type === "words";

export function ContentForm({ resource: slug, id, values: stored, defaults = {}, options, backHref }: {
  resource: ResourceSlug;
  id?: string;
  values?: Record<string, Value>;
  defaults?: Record<string, string>;
  options: Options;
  backHref: string;
}) {
  const resource = RESOURCES[slug];
  // A new item with exercises has none yet, so it cannot be published from this form.
  const fields = resource.fields.filter((f) => id || !(f.name === "isPublished" && resource.exercises));
  const [values, setValues] = useState<Record<string, Value>>(() => Object.fromEntries(resource.fields.map((f) => [f.name, stored?.[f.name] ?? defaults[f.name] ?? initialValue(f)])));
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();
  const set = (name: string, value: Value) => setValues((all) => ({ ...all, [name]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const saved = await run(() => api<{ id: string }>(`/api/admin/content/${slug}${id ? `/${id}` : ""}`, { method: id ? "PUT" : "POST", body: values }));
    if (!saved) return;
    toast(id ? "ცვლილებები შენახულია" : `დაემატა: ${resource.one}`);
    if (!id) router.push(resource.exercises ? `/admin/content/${slug}/${saved.id}` : backHref);
    router.refresh();
  }

  function control(f: Field) {
    const value = values[f.name]!;
    const fieldError = error?.fields[f.name];
    const shared = { required: f.required, value: value as string, lang: "lang" in f ? f.lang : undefined };
    switch (f.type) {
      case "checkbox":
        return <Checkbox label={f.label} checked={value as boolean} onChange={(e) => set(f.name, e.target.checked)} />;
      case "audio":
        return <AudioField label={f.label} value={value as string} onChange={(v) => set(f.name, v)} />;
      case "rows":
        return <RowsField field={f} rows={value as Rows} onChange={(v) => set(f.name, v)} />;
      case "textarea":
        return <Labeled label={f.label} hint={f.hint} error={fieldError}><Textarea {...shared} rows={f.max || (value as string).length < 200 ? 3 : 10} onChange={(e) => set(f.name, e.target.value)} /></Labeled>;
      case "select":
      case "ref": {
        const list = f.type === "select" ? f.options : (options[f.to] ?? []);
        return (
          <Labeled label={f.label} hint={f.hint} error={fieldError}>
            <Select {...shared} onChange={(e) => set(f.name, e.target.value)}>
              {(!f.required || f.type === "ref") && <option value="">აირჩიე</option>}
              {list.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </Select>
          </Labeled>
        );
      }
      case "number":
        return <Labeled label={f.label} hint={f.hint} error={fieldError}><Input {...shared} type="number" min={f.min} max={f.max} required onChange={(e) => set(f.name, e.target.value)} /></Labeled>;
      default:
        return <Labeled label={f.label} hint={f.hint} error={fieldError}><Input {...shared} onChange={(e) => set(f.name, e.target.value)} /></Labeled>;
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
      {fields.map((f) => <div key={f.name} className={isWide(f) ? "sm:col-span-2" : ""}>{control(f)}</div>)}
      {error && <div className="sm:col-span-2"><Notice tone="bad">{error.message}</Notice></div>}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" busy={busy}>{id ? "შენახვა" : "დამატება"}</Button>
        <ButtonLink href={backHref} variant="secondary">უკან</ButtonLink>
      </div>
    </form>
  );
}

function RowsField({ field, rows, onChange }: { field: Extract<Field, { type: "rows" }>; rows: Rows; onChange: (rows: Rows) => void }) {
  const update = (index: number, name: string, value: string) => onChange(rows.map((r, i) => (i === index ? { ...r, [name]: value } : r)));
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-medium">{field.label}</legend>
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className={`grid flex-1 gap-2 ${field.columns.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              {field.columns.map((c) => <Input key={c.name} aria-label={`${c.label}, ${i + 1}`} placeholder={c.label} value={row[c.name] ?? ""} onChange={(e) => update(i, c.name, e.target.value)} />)}
            </div>
            <button type="button" aria-label={`წაშალე ხაზი ${i + 1}`} onClick={() => onChange(rows.filter((_, n) => n !== i))} className="grid size-11 shrink-0 place-items-center rounded-lg text-bad hover:bg-bad-soft"><Trash2 className="size-5" aria-hidden /></button>
          </div>
        ))}
      </div>
      <Button variant="ghost" size="sm" className="mt-2" onClick={() => onChange([...rows, Object.fromEntries(field.columns.map((c) => [c.name, ""]))])}><Plus className="size-4" aria-hidden />ხაზის დამატება</Button>
    </fieldset>
  );
}
