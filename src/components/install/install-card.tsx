"use client";

import { Share, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { install, useInstallWay } from "./install-store";

/** Offers to put the site on the home screen. Renders nothing where that is done already or not possible. */
export function InstallCard({ className = "" }: { className?: string }) {
  const way = useInstallWay();
  if (way === "none") return null;
  return (
    <section aria-label="აპის დაყენება" className={`card flex flex-wrap items-center gap-4 p-4 sm:p-5 ${className}`}>
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Smartphone className="size-6" aria-hidden /></span>
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="text-[17px] font-bold">დააყენე LinguaPro აპივით</h2>
        {way === "prompt" ? (
          <p className="text-[15px] text-muted">ხატულა ეკრანზე გაჩნდება და საიტი ერთი შეხებით გაიხსნება. ადგილს თითქმის არ იკავებს.</p>
        ) : (
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-[15px] text-muted">
            <li>გახსენი საიტი Safari-ში და შეეხე გაზიარების ღილაკს <Share className="inline size-4 align-[-2px]" aria-label="კვადრატი ზევით ისრით" /></li>
            <li>აირჩიე „Add to Home Screen“ და მერე „Add“</li>
            <li>აპში პირველ ჯერზე ხელახლა შედი შენი ანგარიშით</li>
          </ol>
        )}
      </div>
      {way === "prompt" && <Button onClick={() => void install()}>დაყენება</Button>}
    </section>
  );
}
