import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders trusted-format content without raw HTML, so admin text cannot inject markup. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 leading-relaxed [&_code]:rounded [&_code]:bg-primary-soft [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-sans [&_code]:font-medium [&_code]:text-primary [&_h3]:pt-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_td]:border-t [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:bg-sunken [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_ul]:space-y-1">
      {/* The plain Markdown standard has no tables; they come from the GitHub flavour. */}
      <ReactMarkdown remarkPlugins={[[remarkGfm, { singleTilde: false }]]} components={{ table: ({ children: rows }) => <div className="overflow-x-auto rounded-[10px] border border-line"><table className="w-full border-collapse text-[15px]">{rows}</table></div> }}>{children}</ReactMarkdown>
    </div>
  );
}
