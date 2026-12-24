/** Invented people, made with an image model. Each has a photo in public/tutors: .jpg for our pages, .png for the video service. */
export const TUTORS = [
  { id: "emma", name: "Emma", ka: "ემა", voiceId: "6bfbe25a-979d-40f3-a92b-5394170af54b" },
  { id: "grace", name: "Grace", ka: "გრეისი", voiceId: "04965b9e-ff4c-4b54-a4dc-fba6e458c760" },
  { id: "lucy", name: "Lucy", ka: "ლუსი", voiceId: "1c6fa8a7-9aa4-4a17-a75e-3e5eb863fccf" },
] as const;

export type Tutor = (typeof TUTORS)[number];

export const TUTOR_COOKIE = "tutor";

/** The tutor whose id the learner's cookie holds, or the first one. */
export const tutorById = (id: string | undefined): Tutor => TUTORS.find((t) => t.id === id) ?? TUTORS[0];
