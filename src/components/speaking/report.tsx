import { SayButton } from "@/components/audio/say-button";
import { Badge, ProgressBar } from "@/components/ui";
import type { SpeakingReport } from "@/lib/speaking";

const CRITERIA = [["grammar", "გრამატიკა"], ["vocabulary", "ლექსიკა"], ["fluency", "სიმდიდრე და გამართულობა"], ["interaction", "დიალოგის წარმართვა"]] as const;

export function SpeakingReportView({ report }: { report: SpeakingReport }) {
  return (
    <section aria-label="საუბრის შეფასება" className="mb-10 space-y-5">
      <div className="cloth rounded-[14px] p-6">
        <div className="flex items-center gap-5"><p className="text-5xl font-bold text-white tabular-nums">{report.overall}%</p><Badge tone="saffron">{report.cefr} დონე</Badge></div>
        <p className="mt-4 leading-relaxed">{report.summaryKa}</p>
      </div>
      <ul className="card grid gap-4 p-5 sm:grid-cols-2">{CRITERIA.map(([key, label]) => <li key={key}><div className="mb-1.5 flex justify-between"><span>{label}</span><span className="font-semibold tabular-nums">{report[key]}</span></div><ProgressBar value={report[key]} label={label} /></li>)}</ul>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><h2 className="font-bold">რა გამოგივიდა</h2><ul className="mt-2 list-disc space-y-1 pl-5">{report.strengthsKa.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div><h2 className="font-bold">რაზე იმუშაო</h2><ul className="mt-2 list-disc space-y-1 pl-5">{report.improveKa.map((s) => <li key={s}>{s}</li>)}</ul></div>
      </div>
      <div><h2 className="mb-2 font-bold">სასარგებლო ფრაზები</h2><ul className="card divide-y divide-line">{report.phrases.map((p) => <li key={p.en} className="flex items-center gap-2 p-3"><SayButton text={p.en} /><p><span lang="en" className="font-medium">{p.en}</span><span className="block text-muted">{p.ka}</span></p></li>)}</ul></div>
    </section>
  );
}
