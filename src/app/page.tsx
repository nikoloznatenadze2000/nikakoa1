import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { LandingDemo } from "@/components/landing-demo";
import { Logo } from "@/components/logo";
import { Mascot } from "@/components/mascot";
import { getCurrentUser } from "@/server/auth/session";

const POINTS = [
  { title: "გაკვეთილები დონეების მიხედვით", text: "თითო გაკვეთილი 8 წუთამდეა და ერთ კონკრეტულ მიზანს ემსახურება." },
  { title: "შეცდომების ახსნა ქართულად", text: "ხედავ არა მხოლოდ სწორ პასუხს, არამედ მიზეზსაც." },
  { title: "ფილმები და საკითხავი თარგმანით", text: "შეეხე ნებისმიერ სიტყვას და იქვე ნახავ, რას ნიშნავს ქართულად." },
];

export default async function Home() {
  if (await getCurrentUser()) redirect("/learn");
  return (
    <main className="min-h-dvh">
      <div className="cloth">
        <div className="mx-auto flex min-h-[72dvh] max-w-6xl flex-col px-5 py-6">
          <div className="flex items-center justify-between gap-3">
            <Logo className="text-white" />
            <ButtonLink href="/login" size="sm" className="!bg-white/10 !text-white hover:!bg-white/20">შესვლა</ButtonLink>
          </div>
          <div className="my-auto grid items-center gap-10 py-14 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h1 className="text-4xl leading-[1.15] font-bold text-white sm:text-5xl xl:text-6xl">ისწავლე ინგლისური ქართულად</h1>
              <p className="mt-5 max-w-xl text-lg text-cloth-ink">გაკვეთილები, მოსმენა, წერა და ცოცხალი საუბარი AI რეპეტიტორთან. დაიწყე ნულიდან ან შენი დონიდან.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/register" variant="saffron" size="lg">დაიწყე უფასოდ</ButtonLink>
              </div>
            </div>
            <div>
              <Mascot mood="cheer" className="mx-auto -mb-3 size-32" />
              <LandingDemo />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-3">
        {POINTS.map((p) => (
          <div key={p.title} className="border-t-4 border-saffron pt-4">
            <h2 className="text-lg font-bold">{p.title}</h2>
            <p className="mt-2 text-muted">{p.text}</p>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-14">
        <Link href="/grammar" className="card flex items-center justify-between gap-4 p-5 transition-colors hover:border-primary">
          <span><span className="block text-lg font-bold">ინგლისური გრამატიკა ქართულად</span><span className="block text-muted">წაიკითხე წესები და მაგალითები რეგისტრაციის გარეშე.</span></span>
          <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden />
        </Link>
        <p className="mt-8 text-center text-[15px] text-muted"><Link href="/privacy" className="underline underline-offset-4">კონფიდენციალურობის პოლიტიკა</Link></p>
      </div>
    </main>
  );
}
