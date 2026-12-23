import type { Cefr, ListeningKind, ReadingKind, Skill, SpeakingMode, WritingKind, ExerciseType, AssessmentKind } from "@/generated/prisma/enums";

export const CEFR_ORDER: Cefr[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const CEFR_KA: Record<Cefr, string> = {
  A1: "დამწყები",
  A2: "საბაზისო",
  B1: "საშუალო",
  B2: "საშუალოზე მაღალი",
  C1: "მაღალი",
  C2: "სრულყოფილი",
};

export const SKILLS: Skill[] = ["VOCABULARY", "GRAMMAR", "LISTENING", "READING", "WRITING", "SPEAKING"];

export const SKILL_KA: Record<Skill, string> = {
  VOCABULARY: "ლექსიკა",
  GRAMMAR: "გრამატიკა",
  LISTENING: "მოსმენა",
  READING: "კითხვა",
  WRITING: "წერა",
  SPEAKING: "საუბარი",
};

/** Keys are what the dictionary stores; administrators may type others. */
export const PART_OF_SPEECH_KA: Record<string, string> = {
  noun: "არსებითი სახელი",
  verb: "ზმნა",
  "phrasal verb": "ფრაზული ზმნა",
  adjective: "ზედსართავი სახელი",
  adverb: "ზმნიზედა",
  pronoun: "ნაცვალსახელი",
  preposition: "წინდებული",
  conjunction: "კავშირი",
  number: "რიცხვითი სახელი",
  exclamation: "შორისდებული",
  phrase: "ფრაზა",
  idiom: "იდიომა",
};

export const LISTENING_KIND_KA: Record<ListeningKind, string> = {
  CONVERSATION: "მოკლე საუბარი",
  EVERYDAY: "ყოველდღიური დიალოგი",
  BUSINESS: "საქმიანი საუბარი",
  INTERVIEW: "ინტერვიუ",
  NEWS: "ახალი ამბები",
  EDUCATIONAL: "საგანმანათლებლო",
};

export const READING_KIND_KA: Record<ReadingKind, string> = {
  STORY: "მოთხრობა",
  NEWS: "ახალი ამბავი",
  BUSINESS: "საქმიანი ტექსტი",
  ARTICLE: "სტატია",
  DIALOGUE: "დიალოგი",
  PROFESSIONAL: "პროფესიული ტექსტი",
};

export const WRITING_KIND_KA: Record<WritingKind, string> = {
  SENTENCES: "წინადადებები",
  PARAGRAPH: "აბზაცი",
  EMAIL: "ელფოსტა",
  ESSAY: "ესე",
  BUSINESS: "საქმიანი წერილი",
  STORY: "მოთხრობა",
};

export const SPEAKING_MODE_KA: Record<SpeakingMode, string> = {
  BEGINNER: "დამწყების საუბარი",
  EVERYDAY: "ყოველდღიური ინგლისური",
  BUSINESS: "საქმიანი ინგლისური",
  FREE: "თავისუფალი საუბარი",
  INTERVIEW: "გასაუბრება სამსახურზე",
  TRAVEL: "მოგზაურობა",
  ACADEMIC: "აკადემიური დისკუსია",
};

export const ASSESSMENT_KIND_KA: Record<AssessmentKind, string> = {
  UNIT_EXAM: "თავის გამოცდა",
  LEVEL_EXAM: "დონის გამოცდა",
  VOCABULARY: "ლექსიკის ტესტი",
  LISTENING: "მოსმენის ტესტი",
  GRAMMAR: "გრამატიკის ტესტი",
  READING: "კითხვის ტესტი",
  WRITING: "წერის შეფასება",
};

export const EXERCISE_TYPE_KA: Record<ExerciseType, string> = {
  MULTIPLE_CHOICE: "არჩევითი პასუხი",
  FILL_BLANK: "გამოტოვებული სიტყვა",
  TRANSLATE_TO_TARGET: "თარგმანი: ქართულიდან ინგლისურად",
  TRANSLATE_TO_NATIVE: "თარგმანი: ინგლისურიდან ქართულად",
  MATCH_DEFINITION: "სიტყვა და განმარტება",
  MATCH_PICTURE: "სიტყვა და სურათი",
  ORDER_WORDS: "სიტყვების დალაგება",
  CORRECT_MISTAKE: "შეცდომის გასწორება",
  LISTEN_SELECT: "მოუსმინე და აირჩიე",
  LISTEN_TYPE: "მოუსმინე და დაწერე",
  READ_ANSWER: "წაიკითხე და უპასუხე",
  COMPLETE_CONVERSATION: "დიალოგის შევსება",
  WRITE_PARAGRAPH: "მოკლე ტექსტის დაწერა",
  PRONUNCIATION: "გამოთქმა",
  SPEAKING_QUESTION: "ზეპირი პასუხი",
};
