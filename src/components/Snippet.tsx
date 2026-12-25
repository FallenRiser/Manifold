import { colourCode } from "@/lib/colourCode";

/** A few lines of code to read, with nothing to press. CodeBlock is the one that runs. */
export function Snippet({ children }: { children: string }) {
  return (
    <pre className="snippet">
      <code className="sh-block" dangerouslySetInnerHTML={{ __html: colourCode(children.replace(/^\n+|\n+$/g, "")) }} />
    </pre>
  );
}
