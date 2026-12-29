import { HEART_MINUTES, MAX_HEARTS } from "./hearts";
import { PLANS } from "./plans";

const { FREE, PREMIUM } = PLANS;

/** What each plan gives, in the learner's words. */
export const PLAN_POINTS = {
  FREE: [`დღეში ${FREE.lessonsPerDay} გაკვეთილი`, `${MAX_HEARTS} გული, ყოველ ${HEART_MINUTES} წუთში ერთი ბრუნდება`, "დონეები A1-დან B1-მდე", "ლექსიკა და ძირითადი გრამატიკა", `დღეში ${FREE.aiSessionsPerDay} AI საუბარი და ${FREE.aiReviewsPerDay} AI შეფასება`],
  PREMIUM: ["შეუზღუდავი გაკვეთილები და გულები", "ყველა დონე A1-დან C2-მდე", "მოსმენის სრული ბიბლიოთეკა და რთული გრამატიკა", `დღეში ${PREMIUM.aiSessionsPerDay}-მდე AI საუბარი და ${PREMIUM.aiReviewsPerDay}-მდე შეფასება`, "დეტალური ანალიტიკა"],
};
