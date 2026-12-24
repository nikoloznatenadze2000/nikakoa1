import { addDays, daysBetween, weekStart } from "./dates";

export interface PlanWeek {
  /** Monday. */
  start: Date;
  /** Full weeks between this one and the week of the exam; 0 is the exam week. */
  left: number;
  titleKa: string;
  aboutKa: string;
  /** Where to practise the skill of the week. */
  practice: { href: string; label: string } | null;
  /** The exam task to do this week. */
  task: number | null;
  mock: boolean;
}

/** One skill a week, in the order of the exam tasks. */
const SKILLS = [
  { task: 1, titleKa: "მოსმენა", aboutKa: "მოუსმინე ორ ახალ ჩანაწერს, თითოს ორჯერ, და მერე წაიკითხე ტრანსკრიპტი.", practice: { href: "/listening", label: "მოსმენის ჩანაწერები" } },
  { task: 2, titleKa: "კითხვა: მთავარი აზრის პოვნა", aboutKa: "წაიკითხე ორი ტექსტი და თითო აბზაცს ერთი სიტყვით დაარქვი სახელი.", practice: { href: "/reading", label: "საკითხავი ტექსტები" } },
  { task: 3, titleKa: "კითხვა: დეტალები", aboutKa: "წაიკითხე ორი ტექსტი და პასუხის დამადასტურებელი წინადადება იპოვე.", practice: { href: "/reading", label: "საკითხავი ტექსტები" } },
  { task: 4, titleKa: "ლექსიკა", aboutKa: "ისწავლე ერთი თემის სიტყვები და ყოველდღე გაიმეორე.", practice: { href: "/vocabulary", label: "ლექსიკის თემები" } },
  { task: 5, titleKa: "გრამატიკა", aboutKa: "გაიმეორე ორი თემა, მაგალითად არტიკლები და წინდებულები.", practice: { href: "/grammar", label: "გრამატიკის თემები" } },
  { task: 6, titleKa: "დიალოგი", aboutKa: "გაიარე ორი სცენა და დააკვირდი, რომელ კითხვას რა პასუხი მოსდევს.", practice: { href: "/speaking/scenes", label: "საუბრის სცენები" } },
];

/**
 * The weeks from today to the exam. Everything is counted back from the exam, so the plan
 * of a given week stays the same whenever the learner looks at it.
 */
export function examPlan(today: Date, examDay: Date): PlanWeek[] {
  const first = weekStart(today);
  const total = Math.max(0, daysBetween(first, weekStart(examDay)) / 7);
  return Array.from({ length: total + 1 }, (_, i) => {
    const left = total - i;
    const start = addDays(first, i * 7);
    if (left === 0) return { start, left, titleKa: "გამოცდის კვირა", aboutKa: "ახალს აღარაფერს სწავლობ. გადახედე შეცდომებს და ესეს ნიმუშებს, წინა დღეს კი დაისვენე.", practice: { href: "/play?kind=MISTAKES", label: "შეცდომების გამეორება" }, task: null, mock: false };
    if (left === 1) return { start, left, titleKa: "ბოლო საცდელი გამოცდა", aboutKa: "ჩააბარე სრული საცდელი იმავე საათზე, როცა გამოცდა გაქვს. მერე ყველა შეცდომის ახსნა წაიკითხე.", practice: null, task: null, mock: true };
    const { task, titleKa, aboutKa, practice } = SKILLS[(left - 2) % SKILLS.length]!;
    return { start, left, titleKa, aboutKa, practice, task, mock: left % 4 === 1 };
  });
}
