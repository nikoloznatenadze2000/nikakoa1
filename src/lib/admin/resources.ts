import { ASSESSMENT_KIND_KA, CEFR_KA, CEFR_ORDER, LISTENING_KIND_KA, READING_KIND_KA, SKILL_KA, SKILLS, WRITING_KIND_KA } from "@/lib/labels";

/**
 * Every kind of learning material the admin panel can edit, described once.
 * Forms, tables, validation and the API are all derived from this file.
 */

export type ResourceSlug = "courses" | "levels" | "units" | "lessons" | "assessments" | "categories" | "vocabulary" | "grammar" | "listening" | "reading" | "films" | "writing";
export type ExerciseParent = "lessonId" | "grammarTopicId" | "listeningId" | "readingId" | "filmId" | "assessmentId";

interface Base {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
}

export type Field =
  | (Base & { type: "text" | "textarea"; lang?: "en"; max?: number })
  | (Base & { type: "number"; min: number; max: number; initial: number })
  | (Base & { type: "select"; options: [value: string, label: string][] })
  | (Base & { type: "checkbox"; initial?: boolean })
  | (Base & { type: "ref"; to: ResourceSlug | "languages" })
  | (Base & { type: "audio" })
  /** Comma-separated text stored as an array. */
  | (Base & { type: "list" })
  /** Comma-separated dictionary words stored as links. */
  | (Base & { type: "words" })
  /** Child rows edited in place. */
  | (Base & { type: "rows"; columns: { name: string; label: string }[] });

export interface Resource {
  slug: ResourceSlug;
  title: string;
  /** "Add ..." button and form heading. */
  one: string;
  /** Column shown first in lists and in breadcrumbs. */
  titleField: string;
  columns: { name: string; label: string }[];
  search: string[];
  fields: Field[];
  parent?: { field: string; resource: ResourceSlug };
  children?: ResourceSlug[];
  exercises?: ExerciseParent;
  /** Has an isPublished switch. */
  publishable?: boolean;
  filterByLevel?: boolean;
}

const pairs = <K extends string>(labels: Record<K, string>) => Object.entries(labels) as [K, string][];
const cefr: Field = { name: "cefr", label: "დონე", type: "select", required: true, options: CEFR_ORDER.map((c) => [c, `${c}: ${CEFR_KA[c]}`]) };
const order: Field = { name: "order", label: "რიგითი ნომერი", hint: "სიაში ადგილს განსაზღვრავს, პირველია 0", type: "number", min: 0, max: 9999, initial: 0 };
const published: Field = { name: "isPublished", label: "გამოქვეყნებულია", type: "checkbox" };
const premium: Field = { name: "isPremium", label: "მხოლოდ პრემიუმ გეგმაში", type: "checkbox" };
const titleEn: Field = { name: "titleEn", label: "სათაური ინგლისურად", type: "text", lang: "en", required: true };
const titleKa: Field = { name: "titleKa", label: "სათაური ქართულად", type: "text", required: true };
const words: Field = { name: "vocabulary", label: "სიტყვები", type: "words", hint: "ლექსიკონში არსებული ინგლისური სიტყვები, მძიმით გამოყოფილი" };

export const RESOURCES: Record<ResourceSlug, Resource> = {
  courses: {
    slug: "courses", title: "კურსები", one: "კურსი", titleField: "titleKa", search: ["titleKa", "title"], publishable: true, children: ["levels"],
    columns: [{ name: "titleKa", label: "კურსი" }, { name: "slug", label: "მისამართი" }],
    fields: [
      { name: "title", label: "სათაური ინგლისურად", type: "text", lang: "en", required: true },
      titleKa,
      { name: "slug", label: "მოკლე მისამართი", hint: "ლათინური ასოები და დეფისი, მაგალითად english-for-georgians", type: "text", required: true },
      { name: "targetCode", label: "შესასწავლი ენა", type: "ref", to: "languages", required: true },
      { name: "sourceCode", label: "ახსნების ენა", type: "ref", to: "languages", required: true },
      { name: "descriptionKa", label: "აღწერა", type: "textarea" },
      published,
    ],
  },
  levels: {
    slug: "levels", title: "დონეები", one: "დონე", titleField: "titleKa", search: ["titleKa"], parent: { field: "courseId", resource: "courses" }, children: ["units"],
    columns: [{ name: "cefr", label: "დონე" }, { name: "titleKa", label: "სახელი" }],
    fields: [cefr, titleKa, { name: "courseId", label: "კურსი", type: "ref", to: "courses", required: true }, order, { name: "descriptionKa", label: "აღწერა", type: "textarea" }],
  },
  units: {
    slug: "units", title: "თავები", one: "თავი", titleField: "titleKa", search: ["titleKa", "titleEn"], parent: { field: "levelId", resource: "levels" }, children: ["lessons"],
    columns: [{ name: "titleKa", label: "თავი" }, { name: "titleEn", label: "ინგლისურად" }],
    fields: [titleKa, titleEn, { name: "levelId", label: "დონე", type: "ref", to: "levels", required: true }, order, { name: "descriptionKa", label: "აღწერა", type: "textarea" }],
  },
  lessons: {
    slug: "lessons", title: "გაკვეთილები", one: "გაკვეთილი", titleField: "titleKa", search: ["titleKa", "titleEn"], parent: { field: "unitId", resource: "units" }, exercises: "lessonId", publishable: true,
    columns: [{ name: "titleKa", label: "გაკვეთილი" }, { name: "titleEn", label: "ინგლისურად" }],
    fields: [
      titleKa, titleEn,
      { name: "objectiveKa", label: "სასწავლო მიზანი", hint: "რას შეძლებს მოსწავლე გაკვეთილის შემდეგ", type: "textarea", required: true },
      { name: "unitId", label: "თავი", type: "ref", to: "units", required: true },
      { name: "focus", label: "მთავარი უნარი", type: "select", required: true, options: SKILLS.map((s) => [s, SKILL_KA[s]]) },
      { name: "minutes", label: "ხანგრძლივობა, წუთი", type: "number", min: 1, max: 120, initial: 8 },
      order, words, published,
    ],
  },
  assessments: {
    slug: "assessments", title: "ტესტები და გამოცდები", one: "ტესტი", titleField: "titleKa", search: ["titleKa"], exercises: "assessmentId", publishable: true,
    columns: [{ name: "titleKa", label: "ტესტი" }, { name: "kind", label: "ტიპი" }],
    fields: [
      titleKa,
      { name: "kind", label: "ტიპი", type: "select", required: true, options: pairs(ASSESSMENT_KIND_KA) },
      { name: "descriptionKa", label: "აღწერა", type: "textarea" },
      { name: "unitId", label: "თავი", hint: "მხოლოდ თავის გამოცდისთვის", type: "ref", to: "units" },
      { name: "levelId", label: "დონე", hint: "მხოლოდ დონის გამოცდისთვის", type: "ref", to: "levels" },
      { name: "passScore", label: "ჩასაბარებელი ქულა, %", type: "number", min: 1, max: 100, initial: 70 },
      { name: "minutes", label: "დრო, წუთი", type: "number", min: 1, max: 240, initial: 15 },
      published,
    ],
  },
  categories: {
    slug: "categories", title: "სიტყვების სიები", one: "სია", titleField: "titleKa", search: ["titleKa", "titleEn"], children: ["vocabulary"],
    columns: [{ name: "titleKa", label: "სია" }, { name: "titleEn", label: "ინგლისურად" }],
    fields: [titleKa, titleEn, { name: "slug", label: "მოკლე მისამართი", type: "text", required: true }, { name: "emoji", label: "ნიშანი (emoji)", type: "text", max: 8 }, order],
  },
  vocabulary: {
    slug: "vocabulary", title: "ლექსიკონი", one: "სიტყვა", titleField: "word", search: ["word", "translationKa"], parent: { field: "categoryId", resource: "categories" }, filterByLevel: true,
    columns: [{ name: "word", label: "სიტყვა" }, { name: "translationKa", label: "თარგმანი" }, { name: "cefr", label: "დონე" }],
    fields: [
      { name: "word", label: "სიტყვა", type: "text", lang: "en", required: true },
      { name: "translationKa", label: "თარგმანი", type: "text", required: true },
      { name: "partOfSpeech", label: "მეტყველების ნაწილი", hint: "noun, verb, adjective…", type: "text", lang: "en" },
      { name: "ipa", label: "ტრანსკრიფცია (IPA)", type: "text", lang: "en" },
      cefr,
      { name: "categoryId", label: "სია", type: "ref", to: "categories" },
      { name: "definitionEn", label: "განმარტება ინგლისურად", type: "textarea", lang: "en" },
      { name: "exampleEn", label: "მაგალითი", type: "textarea", lang: "en" },
      { name: "exampleKa", label: "მაგალითის თარგმანი", type: "textarea" },
      { name: "synonyms", label: "სინონიმები", hint: "მძიმით გამოყოფილი", type: "list" },
      { name: "antonyms", label: "ანტონიმები", hint: "მძიმით გამოყოფილი", type: "list" },
      { name: "emoji", label: "ნიშანი (emoji)", type: "text", max: 8 },
      { name: "audioUsId", label: "ამერიკული გამოთქმა", type: "audio" },
      { name: "audioGbId", label: "ბრიტანული გამოთქმა", type: "audio" },
    ],
  },
  grammar: {
    slug: "grammar", title: "გრამატიკა", one: "თემა", titleField: "titleKa", search: ["titleKa", "titleEn"], exercises: "grammarTopicId", publishable: true, filterByLevel: true,
    columns: [{ name: "titleKa", label: "თემა" }, { name: "titleEn", label: "ინგლისურად" }, { name: "cefr", label: "დონე" }],
    fields: [
      titleKa, titleEn, { name: "slug", label: "მოკლე მისამართი", type: "text", required: true }, cefr, order,
      { name: "summaryKa", label: "მოკლე აღწერა", type: "textarea", required: true },
      { name: "explanationKa", label: "ახსნა", hint: "Markdown: **მუქი**, *დახრილი*, სიები და ცხრილები", type: "textarea", required: true },
      { name: "examples", label: "მაგალითები", type: "rows", columns: [{ name: "en", label: "ინგლისურად" }, { name: "ka", label: "ქართულად" }] },
      { name: "mistakes", label: "ხშირი შეცდომები", type: "rows", columns: [{ name: "wrong", label: "არასწორი" }, { name: "right", label: "სწორი" }, { name: "whyKa", label: "ახსნა" }] },
      premium, published,
    ],
  },
  listening: {
    slug: "listening", title: "მოსმენა", one: "ჩანაწერი", titleField: "titleKa", search: ["titleKa", "titleEn"], exercises: "listeningId", publishable: true, filterByLevel: true,
    columns: [{ name: "titleKa", label: "ჩანაწერი" }, { name: "kind", label: "ტიპი" }, { name: "cefr", label: "დონე" }],
    fields: [
      titleKa, titleEn, cefr,
      { name: "kind", label: "ტიპი", type: "select", required: true, options: pairs(LISTENING_KIND_KA) },
      { name: "accent", label: "აქცენტი", type: "select", required: true, options: [["US", "ამერიკული"], ["GB", "ბრიტანული"]] },
      { name: "audioId", label: "აუდიო", type: "audio" },
      { name: "transcript", label: "ტრანსკრიპტი", hint: "თითო რეპლიკა ახალ ხაზზე, მაგალითად Emma: Hello!", type: "textarea", lang: "en", required: true },
      { name: "transcriptKa", label: "ტრანსკრიპტის თარგმანი", hint: "იმდენივე ხაზი, რამდენიც ორიგინალში", type: "textarea" },
      words, order, premium, published,
    ],
  },
  reading: {
    slug: "reading", title: "საკითხავი", one: "ტექსტი", titleField: "titleKa", search: ["titleKa", "titleEn"], exercises: "readingId", publishable: true, filterByLevel: true,
    columns: [{ name: "titleKa", label: "ტექსტი" }, { name: "kind", label: "ტიპი" }, { name: "cefr", label: "დონე" }],
    fields: [
      titleKa, titleEn, cefr,
      { name: "kind", label: "ტიპი", type: "select", required: true, options: pairs(READING_KIND_KA) },
      { name: "body", label: "ტექსტი ინგლისურად", hint: "აბზაცებს შორის დატოვე ცარიელი ხაზი", type: "textarea", lang: "en", required: true },
      { name: "bodyKa", label: "თარგმანი", hint: "იმდენივე აბზაცი, რამდენიც ორიგინალში", type: "textarea" },
      { name: "grammarNotesKa", label: "გრამატიკული შენიშვნა", hint: "Markdown", type: "textarea" },
      words, order, published,
    ],
  },
  films: {
    slug: "films", title: "ფილმები", one: "სცენა", titleField: "titleKa", search: ["titleKa", "titleEn", "film"], exercises: "filmId", publishable: true, filterByLevel: true,
    columns: [{ name: "titleKa", label: "სცენა" }, { name: "film", label: "ფილმი" }, { name: "cefr", label: "დონე" }],
    fields: [
      titleKa, titleEn, cefr,
      { name: "film", label: "ფილმი და წელი", hint: "მაგალითად Sintel, 2010", type: "text", required: true },
      { name: "aboutKa", label: "რა ხდება სცენაში", type: "textarea" },
      { name: "videoUrl", label: "ვიდეოს მისამართი", hint: "MP4 ფაილის https:// ბმული. დაამატე მხოლოდ ის ფილმი, რომლის გამოყენების უფლებაც გაქვს.", type: "text", required: true },
      { name: "posterUrl", label: "სურათის მისამართი", type: "text" },
      { name: "subtitles", label: "სუბტიტრები", hint: "თითო ფრაზა ახალ ხაზზე: დასაწყისი | დასასრული | ინგლისურად | ქართულად. დრო წამებშია, მაგალითად 2.5 | 4 | Good night. | ღამე მშვიდობისა.", type: "textarea", required: true },
      { name: "credit", label: "ავტორი და ლიცენზია", hint: "ვიდეოს ქვეშ ყოველთვის ჩანს", type: "text", required: true },
      { name: "sourceUrl", label: "სრული ფილმის ბმული", type: "text" },
      order, published,
    ],
  },
  writing: {
    slug: "writing", title: "წერითი დავალებები", one: "დავალება", titleField: "titleKa", search: ["titleKa", "promptEn"], publishable: true, filterByLevel: true,
    columns: [{ name: "titleKa", label: "დავალება" }, { name: "kind", label: "ტიპი" }, { name: "cefr", label: "დონე" }],
    fields: [
      titleKa, cefr,
      { name: "kind", label: "ტიპი", type: "select", required: true, options: pairs(WRITING_KIND_KA) },
      { name: "promptEn", label: "დავალება ინგლისურად", type: "textarea", lang: "en", required: true },
      { name: "promptKa", label: "დავალება ქართულად", type: "textarea", required: true },
      { name: "minWords", label: "მინიმუმ სიტყვა", type: "number", min: 1, max: 2000, initial: 50 },
      { name: "maxWords", label: "მაქსიმუმ სიტყვა", type: "number", min: 1, max: 5000, initial: 200 },
      order, published,
    ],
  },
};

export const findResource = (slug: string): Resource | undefined => (Object.hasOwn(RESOURCES, slug) ? RESOURCES[slug as ResourceSlug] : undefined);

/** Text shown in a list cell for a stored value. */
export function cellText(resource: Resource, column: string, value: unknown): string {
  const field = resource.fields.find((f) => f.name === column);
  if (field?.type === "select" && column !== "cefr") return field.options.find(([v]) => v === value)?.[1] ?? String(value ?? "");
  return String(value ?? "");
}
