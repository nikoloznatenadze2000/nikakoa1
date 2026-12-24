import type { Tutor } from "@/lib/tutors";

/** Stands in for the video call. Bars move while the tutor's voice is heard. */
export function TutorPhoto({ tutor, talking }: { tutor: Tutor; talking: boolean }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/tutors/${tutor.id}.jpg`} alt={tutor.ka} width={768} height={768} className="size-full object-cover" />
      {talking && (
        <span aria-hidden className="absolute top-4 right-4 flex h-10 items-center gap-1 rounded-full bg-[#0d1426]/85 px-4">
          {[0, 1, 2, 3, 4].map((i) => <span key={i} className="tutor-bar h-5 w-1 rounded-full bg-white" style={{ animationDelay: `${i * -170}ms` }} />)}
        </span>
      )}
    </>
  );
}
