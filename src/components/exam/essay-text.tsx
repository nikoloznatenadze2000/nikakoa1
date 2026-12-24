export const EssayText = ({ text }: { text: string }) => (
  <div lang="en" className="card space-y-3 p-5 text-[17px] leading-relaxed">{text.split(/\n+/).map((p, i) => <p key={i} className="break-words">{p}</p>)}</div>
);
