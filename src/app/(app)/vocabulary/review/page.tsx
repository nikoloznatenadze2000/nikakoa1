import type { Metadata } from "next";
import { ReviewDeck } from "@/components/vocabulary/review-deck";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { dueWords } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "სიტყვების გამეორება" };

export default async function ReviewPage() {
  const user = await requireUser();
  return (
    <>
      <PageHeader title="სიტყვების გამეორება">გაიხსენე თარგმანი, მერე შეაფასე რამდენად ადვილად გაგახსენდა.</PageHeader>
      <ReviewDeck words={await dueWords(user)} />
    </>
  );
}
