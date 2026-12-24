/** The tutor's face when there is no video call. The mouth moves while a voice is heard. */
export function DrawnFace({ talking, listening }: { talking: boolean; listening: boolean }) {
  return (
    <svg viewBox="0 0 320 320" className="size-full" aria-hidden data-talking={talking || undefined}>
      <rect width="320" height="320" fill="#dbe6fb" />
      <circle cx="160" cy="150" r="128" fill="#c9d8f6" />
      <path d="M78 176c-14-92 26-138 84-138s96 46 80 142c-4 30-2 52 6 70H70c10-22 12-46 8-74Z" fill="#3b2318" />
      <path d="M36 320c4-52 40-70 86-78h76c46 8 82 26 86 78Z" fill="#24409c" />
      <path d="M128 208h64v38c0 18-14 32-32 32s-32-14-32-32Z" fill="#e2a886" />
      <path d="M122 244l38 40 38-40 12 6-50 58-50-58Z" fill="#fff" />
      <g className={listening ? "tutor-nod" : undefined}>
        <ellipse cx="160" cy="152" rx="58" ry="72" fill="#f3c3a2" />
        <path d="M100 146c0-54 28-80 62-80 36 0 60 26 58 80-10-34-30-50-50-56-12 24-44 34-70 56Z" fill="#4a2d1f" />
        <path d="M120 128q14-9 28-2M172 126q14-7 28 2" stroke="#4a2d1f" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <g className="tutor-blink">
          <ellipse cx="135" cy="146" rx="10" ry="8" fill="#fff" /><circle cx="135.5" cy="146.5" r="5.5" fill="#3c2415" /><circle cx="137.5" cy="144.5" r="1.6" fill="#fff" />
          <ellipse cx="185" cy="146" rx="10" ry="8" fill="#fff" /><circle cx="184.5" cy="146.5" r="5.5" fill="#3c2415" /><circle cx="186.5" cy="144.5" r="1.6" fill="#fff" />
        </g>
        <path d="M160 150q-7 18 1 22" stroke="#d29a78" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <circle cx="122" cy="174" r="10" fill="#ef9f8a" opacity=".45" /><circle cx="198" cy="174" r="10" fill="#ef9f8a" opacity=".45" />
        {talking ? (
          <g className="tutor-mouth"><ellipse cx="160" cy="194" rx="17" ry="11" fill="#7c2323" /><path d="M146 189q14-5 28 0v2h-28Z" fill="#fff" /><ellipse cx="160" cy="201" rx="9" ry="4" fill="#e27a74" /></g>
        ) : (
          <path d="M142 191q18 15 36 0" stroke="#b34a43" strokeWidth="5" strokeLinecap="round" fill="none" />
        )}
      </g>
    </svg>
  );
}
