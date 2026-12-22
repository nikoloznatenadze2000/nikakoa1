import ReactMarkdown from "react-markdown";

/** Renders trusted-format content without raw HTML, so admin text cannot inject markup. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 leading-relaxed [&_code]:rounded [&_code]:bg-primary-soft [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-sans [&_code]:font-medium [&_code]:text-primary [&_h3]:pt-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_ul]:space-y-1">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
