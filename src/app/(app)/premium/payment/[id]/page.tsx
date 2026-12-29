import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WaitForBank } from "@/components/premium/wait-for-bank";
import { PageHeader } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { formatDay, localDay } from "@/lib/dates";
import { requireUser } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { paymentStatus } from "@/server/services/payments";

export const metadata: Metadata = { title: "გადახდის შედეგი" };

// Bank codes a learner can act on: https://api.bog.ge/docs/en/payments/response-codes
const REASONS: Record<string, string> = {
  "101": "ბარათის გამოყენება შეზღუდულია. მიმართე შენს ბანკს.", "103": "ბარათი არასწორია.", "105": "ბარათს ვადა გაუვიდა.", "106": "ბარათის ლიმიტი ამოიწურა.",
  "107": "ბარათზე საკმარისი თანხა არ არის.", "108": "გადახდა არ დადასტურდა.", "111": "დადასტურების დრო ამოიწურა.", expiration: "გადახდის დრო ამოიწურა.",
};

/** The bank sends the learner back here, whatever happened. */
export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const payment = await paymentStatus(user.id, (await params).id).catch((error) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  return (
    <div className="mx-auto max-w-xl">
      {payment.status === "PAID" && (
        <>
          <PageHeader title="პრემიუმი ჩაირთო">გადახდა შესრულდა.{payment.periodEnd && ` პრემიუმი გაქვს ${formatDay(localDay(user.profile.timezone, payment.periodEnd))}-მდე და შემდეგ თავისით განახლდება.`}</PageHeader>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/learn" size="lg">სწავლის გაგრძელება</ButtonLink><ButtonLink href="/premium" size="lg" variant="secondary">ჩემი პრემიუმი</ButtonLink></div>
        </>
      )}
      {payment.status === "PENDING" && (
        <>
          <PageHeader title="ბანკის პასუხს ველოდებით">ჩვეულებრივ წამებში მოდის. თუ გვერდს დახურავ, პრემიუმი გადახდის შემდეგ მაინც ჩაირთვება.</PageHeader>
          <WaitForBank />
        </>
      )}
      {payment.status === "FAILED" && (
        <>
          <PageHeader title="გადახდა არ შესრულდა">{REASONS[payment.failure ?? ""] ?? "ბანკმა გადახდა არ დაადასტურა."}</PageHeader>
          <ButtonLink href="/premium" size="lg">ხელახლა ცდა</ButtonLink>
        </>
      )}
      {payment.status === "REFUNDED" && (
        <>
          <PageHeader title="თანხა დაბრუნებულია">ეს გადახდა გაუქმდა და თანხა ბარათზე დაბრუნდა.</PageHeader>
          <ButtonLink href="/premium" size="lg" variant="secondary">ჩემი პრემიუმი</ButtonLink>
        </>
      )}
    </div>
  );
}
