import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MockExam } from "@/components/exam/mock-exam";
import { StartMock } from "@/components/exam/start-mock";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { runningMock, viewTask } from "@/server/services/exam";
import { EXAM_PAPERS } from "../../../../../../content/exam";

export const metadata: Metadata = { title: "საცდელი გამოცდა" };

export default async function MockPage({ params }: { params: Promise<{ paper: string }> }) {
  const user = await requireUser();
  const { paper: id } = await params;
  const chosen = EXAM_PAPERS.find((p) => p.id === id);
  if (!chosen) notFound();
  const mock = await runningMock(user.id, id);
  if (mock) {
    const { topic, min, max } = chosen.tasks.find((t) => t.essay)!.essay!;
    return <MockExam key={mock.id} id={mock.id} msLeft={mock.msLeft} title={chosen.titleKa} tasks={await Promise.all(chosen.tasks.map(viewTask))} essay={{ topic, min, max }} />;
  }
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/exam" className="text-primary underline-offset-4 hover:underline">ეროვნული გამოცდა</Link>
      <div className="mt-3"><PageHeader title="საცდელი გამოცდა">{chosen.titleKa}: 7 დავალება, 2 საათი და 30 წუთი.</PageHeader></div>
      <ul className="card list-disc space-y-2 p-5 pl-9 text-[17px]">
        <li>დრო დაწყებისთანავე აითვლება და პაუზა არ აქვს, გვერდი რომც დახურო.</li>
        <li>დავალებებს შორის თავისუფლად გადადიხარ და პასუხს ბოლომდე შეცვლი.</li>
        <li>ჩანაწერს გამოცდაზე ორჯერ მოგასმენინებენ. ეცადე, აქაც ორჯერ მოუსმინო.</li>
        <li>როცა დრო გავა, პასუხები თავისით ჩაბარდება. ახსნებს შედეგთან ერთად ნახავ.</li>
        <li>პასუხები ამ ბრაუზერში ინახება, ამიტომ სხვა მოწყობილობაზე ვერ გააგრძელებ.</li>
      </ul>
      <StartMock paper={id} />
    </div>
  );
}
