export type Mood = "happy" | "cheer" | "sad" | "think";

const EYE = "#22160c";

/** ჯიკო, a young Caucasian tur in a blue-tablecloth scarf. */
export function Mascot({ mood = "happy", className = "size-24" }: { mood?: Mood; className?: string }) {
  return (
    <svg viewBox="0 0 120 132" className={className} aria-hidden>
      <g fill="none" strokeLinecap="round">
        <path d="M48 44C44 10 14 4 9 31c-2 13 8 20 15 14M72 44c4-34 34-40 39-13 2 13-8 20-15 14" stroke="#d98d12" strokeWidth="12" />
        <path d="M48 44C44 10 14 4 9 31c-2 13 8 20 15 14M72 44c4-34 34-40 39-13 2 13-8 20-15 14" stroke="#ffd27a" strokeWidth="9" strokeDasharray="1.5 9.5" strokeLinecap="butt" />
      </g>
      <path d="M36 57C22 50 12 56 10 64c9 6 20 5 28 1ZM84 57c14-7 24-1 26 7-9 6-20 5-28 1Z" fill="#8a5526" />
      <path d="M22 132c1-19 15-27 38-27s37 8 38 27Z" fill="#2b48ad" stroke="#dfe7ff" strokeWidth="2" />
      <path d="m38 114 6 6-6 6-6-6ZM82 114l6 6-6 6-6-6ZM60 118l6 6-6 6-6-6Z" fill="#f3b445" />
      <path d="M33 58c4-14 14-20 27-20s23 6 27 20c2 14-4 24-8 33-4 10-10 16-19 16s-15-6-19-16c-4-9-10-19-8-33Z" fill="#b87a42" />
      <path d="M53 104h14l-7 15Z" fill="#8a5526" />
      <ellipse cx="60" cy="90" rx="17" ry="14" fill="#f6e4ca" />
      <path d="m60 44 6 8-6 8-6-8Z" fill="#f6e4ca" />
      <path d="M54 83q6-3 12 0-1 6-6 6t-6-6Z" fill={EYE} />
      {mood === "cheer" ? (
        <path d="M39 70q5-8 10 0M71 70q5-8 10 0" fill="none" stroke={EYE} strokeWidth="3.4" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="44" cy="68" rx="4.6" ry="5.6" fill={EYE} />
          <ellipse cx="76" cy="68" rx="4.6" ry="5.6" fill={EYE} />
          <circle cx={mood === "think" ? 45.5 : 43} cy="66" r="1.7" fill="#fff" />
          <circle cx={mood === "think" ? 77.5 : 75} cy="66" r="1.7" fill="#fff" />
        </>
      )}
      {mood === "sad" && <path d="m36 60 11-4M84 60l-11-4" stroke={EYE} strokeWidth="3" strokeLinecap="round" />}
      {mood === "think" && <path d="m71 57 11-3" stroke={EYE} strokeWidth="3" strokeLinecap="round" />}
      {mood === "cheer" ? (
        <path d="M52 93q8 10 16 0Z" fill="#b8302a" stroke={EYE} strokeWidth="2" strokeLinejoin="round" />
      ) : (
        <path d={{ happy: "M53 94q7 6 14 0", sad: "M54 98q6-5 12 0", think: "M55 96h9" }[mood]} fill="none" stroke={EYE} strokeWidth="2.6" strokeLinecap="round" />
      )}
    </svg>
  );
}
