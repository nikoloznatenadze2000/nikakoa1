/** Shows "c[a]k[e]" with the marked letters in colour. */
export function Marked({ children }: { children: string }) {
  const parts = children.split(/\[([^\]]+)\]/);
  return (
    <span lang="en">
      {parts.map((part, i) => (i % 2 === 1 ? <mark key={i} className="bg-transparent font-bold text-primary underline decoration-saffron decoration-3 underline-offset-4">{part}</mark> : part))}
    </span>
  );
}
