import type { Metadata } from "next";
import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { SCENES } from "../../../../../content/scenes";

export const metadata: Metadata = { title: "საუბრის სცენები" };

export default async function ScenesPage() {
  await requireUser();
  return (
    <>
      <Link href="/speaking" className="text-primary underline-offset-4 hover:underline">საუბარი</Link>
      <div className="mt-3"><PageHeader title="საუბრის სცენები">აირჩიე, რას იტყვი, და ნახე, როგორ გაგრძელდება საუბარი. თუ პასუხი უადგილოა, გაიგებ, რატომ.</PageHeader></div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {SCENES.map((s) => (
          <li key={s.id}>
            <Link href={`/speaking/scenes/${s.id}`} className="card flex h-full items-center gap-4 p-4 transition-colors hover:border-primary">
              <span aria-hidden className="text-4xl">{s.emoji}</span>
              <span className="min-w-0 flex-1"><span className="block text-lg font-bold">{s.titleKa}</span><span className="block text-[15px] text-muted">{s.taskKa}</span></span>
              <Badge>{s.cefr}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
