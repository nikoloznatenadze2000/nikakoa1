import type { SpeakingMode } from "@/generated/prisma/enums";

export interface Scenario {
  id: string;
  mode: SpeakingMode;
  emoji: string;
  titleKa: string;
  /** Tells the tutor which role to play. */
  setting: string;
}

export const SCENARIOS: Scenario[] = [
  { id: "meet", mode: "BEGINNER", emoji: "👋", titleKa: "გაცნობა", setting: "You meet the learner for the first time. Talk about names, countries, jobs and hobbies." },
  { id: "family", mode: "BEGINNER", emoji: "👨‍👩‍👧", titleKa: "ოჯახი და სახლი", setting: "Friendly chat about the learner's family and home." },
  { id: "routine", mode: "BEGINNER", emoji: "⏰", titleKa: "ჩემი დღე", setting: "Friendly chat about the learner's daily routine." },
  { id: "cafe", mode: "EVERYDAY", emoji: "☕", titleKa: "კაფეში", setting: "You are a waiter in a London café. The learner is the customer. Take the order, offer options, handle payment." },
  { id: "shop", mode: "EVERYDAY", emoji: "🛍️", titleKa: "ტანსაცმლის მაღაზიაში", setting: "You are a shop assistant. The learner wants to buy or return clothes." },
  { id: "doctor", mode: "EVERYDAY", emoji: "🩺", titleKa: "ექიმთან", setting: "You are a family doctor. The learner describes a mild everyday problem. Role-play the visit; do not give real medical advice." },
  { id: "neighbour", mode: "EVERYDAY", emoji: "🏠", titleKa: "მეზობელთან საუბარი", setting: "You are a friendly new neighbour making small talk." },
  { id: "meeting", mode: "BUSINESS", emoji: "📊", titleKa: "სამუშაო შეხვედრა", setting: "You are a colleague in a project status meeting. Ask for progress, risks and next steps." },
  { id: "negotiation", mode: "BUSINESS", emoji: "🤝", titleKa: "მოლაპარაკება", setting: "You are a supplier. Negotiate price, delivery and payment terms with the learner." },
  { id: "client", mode: "BUSINESS", emoji: "📞", titleKa: "კლიენტის ზარი", setting: "You are a client calling with a question about an invoice. The learner works in accounting." },
  { id: "interview", mode: "INTERVIEW", emoji: "💼", titleKa: "ზოგადი გასაუბრება", setting: "You are a hiring manager. Run a realistic first-round job interview, one question at a time." },
  { id: "interview-finance", mode: "INTERVIEW", emoji: "🧾", titleKa: "გასაუბრება: ფინანსები", setting: "You are interviewing the learner for an accountant position. Ask about experience, software, tax and deadlines." },
  { id: "airport", mode: "TRAVEL", emoji: "✈️", titleKa: "აეროპორტში", setting: "You are an airline check-in agent, then a border officer. The learner is a traveller." },
  { id: "hotel", mode: "TRAVEL", emoji: "🏨", titleKa: "სასტუმროში", setting: "You are a hotel receptionist. The learner checks in and has a small problem with the room." },
  { id: "directions", mode: "TRAVEL", emoji: "🗺️", titleKa: "გზის კითხვა", setting: "You are a local in New York. The learner is lost and asks for directions." },
  { id: "debate", mode: "ACADEMIC", emoji: "🎓", titleKa: "დისკუსია: ტექნოლოგია განათლებაში", setting: "You are a seminar leader. Discuss technology in education; ask the learner to support opinions with reasons." },
  { id: "climate", mode: "ACADEMIC", emoji: "🌍", titleKa: "დისკუსია: გარემო", setting: "You are a fellow student. Discuss environmental responsibility and compare viewpoints." },
];

/** What the learner sees instead of the instructions to the tutor. */
export const topicTitle = (topic: string) => SCENARIOS.find((s) => s.setting === topic)?.titleKa ?? topic.replace("Free conversation about: ", "");

/** A word as it sounded, scored by the speech service from 0 to 100. */
export interface HeardWord {
  word: string;
  score: number;
  /** The sounds in it that came out worst. */
  weakSounds: string[];
}

export interface Heard {
  text: string;
  /** Null when nothing measures pronunciation on this site. */
  words: HeardWord[] | null;
}

export interface PronunciationNote {
  word: string;
  ipa: string;
  /** What it sounded like, when that is known. */
  heardAs: string | null;
  tipKa: string;
}

/** Whether the learner used Georgian, which in these talks means asking for help. */
export const isGeorgian = (text: string) => /[ა-ჰ]/.test(text);

export interface TurnFeedback {
  /** The tutor's answer in Georgian, when the learner asked in Georgian or did not understand. */
  helpKa?: string | null;
  /** Only for spoken messages. Conversations from before the live tutor have none. */
  pronunciation?: PronunciationNote[];
  corrections: { original: string; corrected: string; kind: "grammar" | "vocabulary"; explanationKa: string }[];
  betterPhrase: { text: string; noteKa: string } | null;
}

export interface SpeakingReport {
  overall: number;
  grammar: number;
  vocabulary: number;
  fluency: number;
  interaction: number;
  cefr: string;
  summaryKa: string;
  strengthsKa: string[];
  improveKa: string[];
  phrases: { en: string; ka: string }[];
}
