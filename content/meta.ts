import type { Cefr, ChallengePeriod, Metric } from "../src/generated/prisma/enums";

export const LEVELS: { cefr: Cefr; ka: string; about: string }[] = [
  { cefr: "A1", ka: "დამწყები", about: "მარტივი ფრაზები საკუთარ თავზე, ოჯახსა და ყოველდღიურ საქმეებზე." },
  { cefr: "A2", ka: "საბაზისო", about: "წარსული, გეგმები, მოგზაურობა და ყოველდღიური სიტუაციები." },
  { cefr: "B1", ka: "საშუალო", about: "დამოუკიდებელი საუბარი ნაცნობ თემებზე, აზრისა და გამოცდილების გადმოცემა." },
  { cefr: "B2", ka: "საშუალოზე მაღალი", about: "თავისუფალი საუბარი რთულ თემებზე და დასაბუთებული მსჯელობა." },
  { cefr: "C1", ka: "მაღალი", about: "ენის მოქნილი გამოყენება აკადემიურ და პროფესიულ გარემოში." },
  { cefr: "C2", ka: "სრულყოფილი", about: "თითქმის ყველაფრის გაგება და ზუსტი, ბუნებრივი გამოხატვა." },
];

export const CATEGORIES: [slug: string, en: string, ka: string, emoji: string][] = [
  ["everyday-life", "Everyday life", "ყოველდღიური ცხოვრება", "🏠"],
  ["business", "Business", "ბიზნესი", "💼"],
  ["finance", "Finance", "ფინანსები", "💳"],
  ["accounting", "Accounting", "ბუღალტერია", "🧮"],
  ["taxation", "Taxation", "გადასახადები", "🧾"],
  ["travel", "Travel", "მოგზაურობა", "✈️"],
  ["technology", "Technology", "ტექნოლოგია", "💻"],
  ["education", "Education", "განათლება", "🎓"],
  ["relationships", "Relationships", "ურთიერთობები", "❤️"],
  ["communication", "Communication", "კომუნიკაცია", "💬"],
  ["basics", "Numbers, days and colours", "რიცხვები, დღეები, ფერები", "🔢"],
  ["phrases", "Useful phrases", "სასაუბრო ფრაზები", "🗨️"],
  ["phrasal-verbs", "Phrasal verbs", "ფრაზული ზმნები", "🔗"],
  ["idioms", "Idioms", "იდიომები", "🧊"],
  ["home", "Home", "სახლი და საოჯახო საქმე", "🛋️"],
  ["food", "Food and cooking", "საჭმელი და სამზარეულო", "🍲"],
  ["health", "Body and health", "სხეული და ჯანმრთელობა", "🩺"],
  ["people", "Feelings and character", "გრძნობები და ხასიათი", "😊"],
  ["shopping", "Clothes and shopping", "ტანსაცმელი და საყიდლები", "🛍️"],
  ["nature", "Nature and animals", "ბუნება და ცხოველები", "🌿"],
  ["city", "City and transport", "ქალაქი და ტრანსპორტი", "🚌"],
  ["leisure", "Sport, art and free time", "სპორტი, ხელოვნება, გართობა", "🎨"],
  ["society", "Society and law", "საზოგადოება და კანონი", "⚖️"],
];

export const ACHIEVEMENTS: [code: string, icon: string, ka: string, about: string, metric: Metric, threshold: number, xp: number][] = [
  ["first-lesson", "🌱", "პირველი ნაბიჯი", "დაასრულე პირველი გაკვეთილი", "LESSONS_COMPLETED", 1, 10],
  ["lessons-10", "📘", "ათი გაკვეთილი", "დაასრულე 10 გაკვეთილი", "LESSONS_COMPLETED", 10, 50],
  ["lessons-50", "🏛️", "მყარი საფუძველი", "დაასრულე 50 გაკვეთილი", "LESSONS_COMPLETED", 50, 200],
  ["streak-3", "🔥", "სამი დღე ზედიზედ", "ისწავლე სამი დღე ზედიზედ", "STREAK_DAYS", 3, 20],
  ["streak-7", "⚡", "ერთი კვირა", "ისწავლე შვიდი დღე ზედიზედ", "STREAK_DAYS", 7, 70],
  ["streak-30", "🌟", "ერთი თვე", "ისწავლე 30 დღე ზედიზედ", "STREAK_DAYS", 30, 300],
  ["words-25", "🗂️", "სიტყვების კოლექცია", "ისწავლე 25 სიტყვა", "WORDS_LEARNED", 25, 40],
  ["words-150", "📚", "მდიდარი ლექსიკა", "ისწავლე 150 სიტყვა", "WORDS_LEARNED", 150, 200],
  ["perfect-1", "🎯", "უშეცდომოდ", "დაასრულე სავარჯიშო 100%-ით", "PERFECT_SCORES", 1, 15],
  ["perfect-20", "💎", "სიზუსტის ოსტატი", "20-ჯერ აიღე 100%", "PERFECT_SCORES", 20, 150],
  ["exam-1", "🎓", "პირველი გამოცდა", "ჩააბარე თავის გამოცდა", "EXAMS_PASSED", 1, 40],
  ["exam-10", "🏅", "დონის დამპყრობი", "ჩააბარე 10 გამოცდა", "EXAMS_PASSED", 10, 250],
  ["listen-5", "🎧", "კარგი მსმენელი", "დაასრულე 5 მოსასმენი", "LISTENING_DONE", 5, 40],
  ["read-5", "📖", "მკითხველი", "დაასრულე 5 საკითხავი ტექსტი", "READING_DONE", 5, 40],
  ["write-3", "✍️", "ავტორი", "მიიღე შეფასება 3 ნაწერზე", "WRITING_DONE", 3, 60],
  ["speak-3", "🎙️", "თანამოსაუბრე", "დაასრულე 3 AI საუბარი", "SPEAKING_DONE", 3, 60],
  ["xp-1000", "🚀", "ათასი ქულა", "დააგროვე 1000 XP", "XP_TOTAL", 1000, 0],
  ["minutes-300", "⏳", "ხუთი საათი", "ისწავლე სულ 300 წუთი", "MINUTES", 300, 100],
];

export const CHALLENGES: [code: string, ka: string, metric: Metric, target: number, period: ChallengePeriod, xp: number][] = [
  ["day-lessons", "დაასრულე 2 გაკვეთილი", "LESSONS_COMPLETED", 2, "DAILY", 15],
  ["day-words", "გაიმეორე 10 სიტყვა", "WORDS_REVIEWED", 10, "DAILY", 10],
  ["week-minutes", "ისწავლე 60 წუთი", "MINUTES", 60, "WEEKLY", 50],
  ["week-listening", "დაასრულე 3 მოსასმენი", "LISTENING_DONE", 3, "WEEKLY", 40],
  ["week-goal", "შეასრულე დღის მიზანი 5-ჯერ", "STREAK_DAYS", 5, "WEEKLY", 60],
];
