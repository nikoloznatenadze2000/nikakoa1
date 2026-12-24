import { TUTORS, type Tutor } from "@/lib/tutors";

export function TutorPicker({ value, onPick }: { value: Tutor; onPick: (tutor: Tutor) => void }) {
  return (
    <fieldset>
      <legend className="mx-auto mb-2 font-semibold">ვისთან გინდა საუბარი?</legend>
      <div className="flex justify-center gap-3">
        {TUTORS.map((t) => (
          <label key={t.id} className="cursor-pointer rounded-[14px] p-1.5 text-center font-semibold has-checked:bg-primary-soft has-checked:text-primary has-focus-visible:outline-2 has-focus-visible:outline-primary">
            <input type="radio" name="tutor" value={t.id} checked={t.id === value.id} onChange={() => onPick(t)} className="sr-only" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/tutors/${t.id}.jpg`} alt="" width={80} height={80} className={`size-20 rounded-[10px] object-cover ring-3 ${t.id === value.id ? "ring-primary" : "ring-transparent"}`} />
            <span className="mt-1.5 block">{t.ka}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
