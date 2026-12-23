import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { findResource, RESOURCES, type Field, type Resource, type ResourceSlug } from "@/lib/admin/resources";
import { parseSubtitles } from "@/lib/subtitles";
import type { CurrentUser } from "../../auth/session";
import { db } from "../../db";
import { AppError, badRequest, conflict, notFound } from "../../errors";
import { audit } from "./audit";

type Row = Record<string, unknown> & { id: string };

/** The slice of a Prisma delegate this file relies on. Every resource maps to one model. */
interface Delegate {
  findMany(args: object): Promise<Row[]>;
  findUnique(args: object): Promise<Row | null>;
  count(args: object): Promise<number>;
  create(args: object): Promise<Row>;
  update(args: object): Promise<Row>;
  delete(args: object): Promise<Row>;
}

const model = (slug: ResourceSlug): Delegate =>
  ({
    courses: db.course,
    levels: db.level,
    units: db.unit,
    lessons: db.lesson,
    assessments: db.assessment,
    categories: db.vocabularyCategory,
    vocabulary: db.vocabulary,
    grammar: db.grammarTopic,
    listening: db.listeningItem,
    reading: db.readingText,
    films: db.filmClip,
    writing: db.writingPrompt,
  })[slug] as unknown as Delegate;

const PAGE_SIZE = 30;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function resourceOr404(slug: string): Resource {
  const resource = findResource(slug);
  if (!resource) throw notFound();
  return resource;
}

const hasField = (r: Resource, name: string) => r.fields.some((f) => f.name === name);

/** Units and lessons read in course order, with the place they belong to beside them. */
const PLACE: Partial<Record<ResourceSlug, { include: object; orderBy: object[]; label: (row: never) => string }>> = {
  units: {
    include: { level: { select: { cefr: true } } },
    orderBy: [{ level: { order: "asc" } }, { order: "asc" }],
    label: (row: { level: { cefr: string } }) => row.level.cefr,
  },
  lessons: {
    include: { unit: { select: { order: true, titleKa: true, level: { select: { cefr: true } } } } },
    orderBy: [{ unit: { level: { order: "asc" } } }, { unit: { order: "asc" } }, { order: "asc" }],
    label: ({ unit }: { unit: { order: number; titleKa: string; level: { cefr: string } } }) => `${unit.level.cefr}, ${unit.order + 1}. ${unit.titleKa}`,
  },
};

function orderBy(r: Resource) {
  if (PLACE[r.slug]) return PLACE[r.slug]!.orderBy;
  const keys = ["cefr", "order", r.titleField].filter((k) => hasField(r, k));
  // Levels and lessons follow their own order; library items are grouped by level first.
  return (r.parent && hasField(r, "order") ? ["order", r.titleField] : keys).map((k) => ({ [k]: "asc" }));
}

export async function listContent(r: Resource, filter: { q?: string; parent?: string; level?: string; page: number }) {
  const where = {
    AND: [
      r.slug === "vocabulary" ? { ownerId: null } : {},
      filter.parent && r.parent ? { [r.parent.field]: filter.parent } : {},
      filter.level && r.filterByLevel ? { cefr: filter.level } : {},
      filter.q ? { OR: r.search.map((s) => ({ [s]: { contains: filter.q, mode: "insensitive" } })) } : {},
    ],
  };
  const child = r.children?.[0];
  const count = child ? { [child === "vocabulary" ? "words" : child]: true } : r.exercises ? { exercises: true } : undefined;
  const place = PLACE[r.slug];
  const include = count || place ? { ...place?.include, ...(count && { _count: { select: count } }) } : undefined;
  const [total, rows] = await Promise.all([
    model(r.slug).count({ where }),
    model(r.slug).findMany({ where, orderBy: orderBy(r), skip: (filter.page - 1) * PAGE_SIZE, take: PAGE_SIZE, include }),
  ]);
  return { total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), rows: rows.map((row) => ({ ...row, items: Object.values((row._count as Record<string, number>) ?? {})[0] ?? null, place: place ? place.label(row as never) : null })) as (Row & { items: number | null; place: string | null })[] };
}

// ── Form values ─────────────────────────────────────────────────────

const splitList = (value: string) => [...new Set(value.split(/[,\n]/).map((v) => v.trim()).filter(Boolean))];

function fieldSchema(f: Field): z.ZodType {
  const missing = `შეავსე ველი: ${f.label}`;
  switch (f.type) {
    case "text":
    case "textarea": {
      const text = z.string().trim().max(f.max ?? (f.type === "text" ? 300 : 20_000), "ტექსტი ძალიან გრძელია");
      return f.required ? text.min(1, missing) : text;
    }
    case "number":
      return z.coerce.number<string>("ჩაწერე რიცხვი").int("ჩაწერე მთელი რიცხვი").min(f.min, `მინიმუმი: ${f.min}`).max(f.max, `მაქსიმუმი: ${f.max}`);
    case "select":
      return z.enum(f.options.map(([v]) => v) as [string, ...string[]], missing);
    case "checkbox":
      return z.boolean();
    case "ref":
    case "audio":
      return f.required ? z.string().min(1, missing).max(64) : z.string().max(64).nullish().transform((v) => v || null);
    case "list":
      return z.string().max(2000).transform(splitList);
    case "words":
      return z.string().max(4000).transform(splitList);
    case "rows":
      return z.array(z.object(Object.fromEntries(f.columns.map((c) => [c.name, z.string().trim().min(1, `შეავსე ველი: ${c.label}`).max(1000)])))).max(50);
  }
}

function parse(r: Resource, input: unknown) {
  const values = z.object(Object.fromEntries(r.fields.map((f) => [f.name, fieldSchema(f)]))).parse(input) as Record<string, unknown>;
  if (typeof values.slug === "string" && !SLUG.test(values.slug)) throw badRequest("მოკლე მისამართი მხოლოდ პატარა ლათინურ ასოებს, ციფრებსა და დეფისს უნდა შეიცავდეს.");
  if (typeof values.maxWords === "number" && values.maxWords < (values.minWords as number)) throw badRequest("მაქსიმუმი მინიმუმზე ნაკლები ვერ იქნება.");
  if (r.slug === "assessments") {
    if (values.kind === "UNIT_EXAM" && !values.unitId) throw badRequest("თავის გამოცდას თავი უნდა მიეთითოს.");
    if (values.kind === "LEVEL_EXAM" && !values.levelId) throw badRequest("დონის გამოცდას დონე უნდა მიეთითოს.");
    if (values.kind !== "UNIT_EXAM") values.unitId = null;
    if (values.kind !== "LEVEL_EXAM") values.levelId = null;
  }
  if (r.slug === "films") {
    const isAddress = (v: unknown) => /^(https:\/\/|\/films\/)\S+$/.test(String(v));
    if (!isAddress(values.videoUrl)) throw badRequest("ვიდეოს მისამართი https:// ბმული უნდა იყოს.");
    if (values.posterUrl && !isAddress(values.posterUrl)) throw badRequest("სურათის მისამართი https:// ბმული უნდა იყოს.");
    if (values.sourceUrl && !/^https:\/\/\S+$/.test(String(values.sourceUrl))) throw badRequest("ფილმის ბმული https:// მისამართი უნდა იყოს.");
    const lines = parseSubtitles(String(values.subtitles));
    if (!Array.isArray(lines)) throw badRequest(`სუბტიტრების მე-${lines.badLine} ხაზი არასწორია. ფორმატი: დასაწყისი | დასასრული | ინგლისურად | ქართულად.`);
  }
  return values;
}

async function wordIds(list: string[]) {
  const found = await db.vocabulary.findMany({ where: { ownerId: null, word: { in: list, mode: "insensitive" } }, select: { id: true, word: true } });
  const known = new Set(found.map((w) => w.word.toLowerCase()));
  const missing = list.filter((w) => !known.has(w.toLowerCase()));
  if (missing.length > 0) throw badRequest(`ლექსიკონში ვერ მოიძებნა: ${missing.join(", ")}. ჯერ დაამატე ეს სიტყვები.`);
  return found.map((w) => w.id);
}

async function toData(r: Resource, values: Record<string, unknown>, updating: boolean) {
  const data: Record<string, unknown> = {};
  for (const f of r.fields) {
    const value = values[f.name];
    if (f.type === "words") data[f.name] = { ...(updating && { deleteMany: {} }), create: (await wordIds(value as string[])).map((vocabularyId) => ({ vocabularyId })) };
    else if (f.type === "rows") data[f.name] = { ...(updating && { deleteMany: {} }), create: (value as object[]).map((row, order) => ({ ...row, order })) };
    else if (f.name === "emoji" && r.slug === "vocabulary") data[f.name] = value || null;
    else data[f.name] = value;
  }
  return data;
}

function friendly(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") throw conflict("ასეთი ჩანაწერი უკვე არსებობს.");
    if (error.code === "P2003") throw badRequest("მითითებული კავშირი აღარ არსებობს. განაახლე გვერდი.");
    if (error.code === "P2025") throw notFound();
  }
  throw error;
}

/** Learners must never open a lesson, test or recording that has nothing in it. */
async function assertPublishable(r: Resource, id: string, audioId?: unknown) {
  if (r.exercises) {
    const count = r.exercises === "assessmentId" ? await db.assessmentExercise.count({ where: { assessmentId: id } }) : await db.exercise.count({ where: { [r.exercises]: id } });
    if (count === 0) throw new AppError(409, "EMPTY", "გამოქვეყნებამდე დაამატე მინიმუმ ერთი სავარჯიშო.");
  }
  if (r.slug === "listening" && !audioId) throw new AppError(409, "NO_AUDIO", "გამოქვეყნებამდე ატვირთე აუდიო.");
}

// ── Reading and writing ─────────────────────────────────────────────

const include = (r: Resource) => {
  const links = Object.fromEntries(
    r.fields.flatMap((f): [string, object][] => (f.type === "words" ? [[f.name, { orderBy: { vocabulary: { word: "asc" } }, include: { vocabulary: { select: { word: true } } } }]] : f.type === "rows" ? [[f.name, { orderBy: { order: "asc" } }]] : [])),
  );
  return Object.keys(links).length > 0 ? links : undefined;
};

export type FormValue = string | boolean | Record<string, string>[];

/** One stored row in the shape the form edits. */
export async function getContent(r: Resource, id: string): Promise<{ title: string; values: Record<string, FormValue> } | null> {
  const row = await model(r.slug).findUnique({ where: { id }, include: include(r) });
  if (!row || (r.slug === "vocabulary" && row.ownerId)) return null;
  const values = Object.fromEntries(
    r.fields.map((f): [string, FormValue] => {
      const value = row[f.name];
      if (f.type === "checkbox") return [f.name, Boolean(value)];
      if (f.type === "list") return [f.name, (value as string[]).join(", ")];
      if (f.type === "words") return [f.name, (value as { vocabulary: { word: string } }[]).map((v) => v.vocabulary.word).join(", ")];
      if (f.type === "rows") return [f.name, (value as Record<string, string>[]).map((v) => Object.fromEntries(f.columns.map((c) => [c.name, v[c.name] ?? ""])))];
      return [f.name, String(value ?? "")];
    }),
  );
  return { title: String(row[r.titleField]), values };
}

export async function createContent(actor: CurrentUser, r: Resource, input: unknown) {
  const values = parse(r, input);
  if (values.isPublished && r.exercises) throw new AppError(409, "EMPTY", "ჯერ შეინახე გამოუქვეყნებლად და დაამატე სავარჯიშოები.");
  try {
    const row = await model(r.slug).create({ data: await toData(r, values, false) });
    await audit(actor.id, "create", r.slug, row.id, { title: String(row[r.titleField]) });
    return { id: row.id };
  } catch (error) {
    friendly(error);
  }
}

export async function updateContent(actor: CurrentUser, r: Resource, id: string, input: unknown) {
  if (!(await getContent(r, id))) throw notFound();
  const values = parse(r, input);
  if (values.isPublished) await assertPublishable(r, id, values.audioId);
  try {
    const row = await model(r.slug).update({ where: { id }, data: await toData(r, values, true) });
    await audit(actor.id, "update", r.slug, id, { title: String(row[r.titleField]) });
    return { id };
  } catch (error) {
    friendly(error);
  }
}

export async function setPublished(actor: CurrentUser, r: Resource, id: string, isPublished: boolean) {
  if (!r.publishable) throw badRequest("ამ მასალას გამოქვეყნება არ სჭირდება.");
  const row = await model(r.slug).findUnique({ where: { id } });
  if (!row) throw notFound();
  if (isPublished) await assertPublishable(r, id, row.audioId);
  await model(r.slug).update({ where: { id }, data: { isPublished } });
  await audit(actor.id, isPublished ? "publish" : "unpublish", r.slug, id, { title: String(row[r.titleField]) });
  return { isPublished };
}

export async function deleteContent(actor: CurrentUser, r: Resource, id: string) {
  const row = await getContent(r, id);
  if (!row) throw notFound();
  const child = r.children?.[0];
  if (child && child !== "vocabulary") {
    const inside = await model(child).count({ where: { [RESOURCES[child].parent!.field]: id } });
    if (inside > 0) throw conflict(`ჯერ წაშალე შიგთავსი: ${RESOURCES[child].title.toLowerCase()} (${inside}).`);
  }
  if (r.exercises === "assessmentId") {
    // Exercises that exist only inside this test go with it.
    await db.exercise.deleteMany({ where: { assessments: { every: { assessmentId: id }, some: {} }, lessonId: null, grammarTopicId: null, listeningId: null, readingId: null, filmId: null, ownerId: null } });
  }
  await model(r.slug).delete({ where: { id } });
  await audit(actor.id, "delete", r.slug, id, { title: row.title });
}

/** Choices for the "ref" fields of a form. */
export async function refOptions(r: Resource): Promise<Record<string, [string, string][]>> {
  const wanted = new Set(r.fields.flatMap((f) => (f.type === "ref" ? [f.to] : [])));
  const load: Record<string, () => Promise<[string, string][]>> = {
    languages: async () => (await db.language.findMany({ orderBy: { name: "asc" } })).map((l) => [l.code, l.nativeName]),
    courses: async () => (await db.course.findMany({ orderBy: { titleKa: "asc" } })).map((c) => [c.id, c.titleKa]),
    levels: async () => (await db.level.findMany({ orderBy: [{ courseId: "asc" }, { order: "asc" }] })).map((l) => [l.id, `${l.cefr}: ${l.titleKa}`]),
    units: async () => (await db.unit.findMany({ orderBy: [{ level: { order: "asc" } }, { order: "asc" }], include: { level: true } })).map((u) => [u.id, `${u.level.cefr}, ${u.order + 1}. ${u.titleKa}`]),
    categories: async () => (await db.vocabularyCategory.findMany({ orderBy: { order: "asc" } })).map((c) => [c.id, c.titleKa]),
  };
  return Object.fromEntries(await Promise.all([...wanted].map(async (to) => [to, await load[to]!()] as const)));
}

/** Path from the course down to the given row's parent. */
export async function breadcrumbs(r: Resource, parentId: string | undefined): Promise<{ href: string; label: string }[]> {
  if (!parentId || !r.parent) return [];
  const parent = RESOURCES[r.parent.resource];
  const row = await model(parent.slug).findUnique({ where: { id: parentId } });
  if (!row) return [];
  const above = parent.parent ? await breadcrumbs(parent, row[parent.parent.field] as string) : [];
  const name = parent.slug === "levels" ? `${row.cefr}: ${row.titleKa}` : String(row[parent.titleField]);
  return [...above, { href: `/admin/content/${r.slug}?parent=${parentId}`, label: name }];
}
