// A notebook-style "executed output" panel. Two modes, and the prop picks both the
// meaning and the styling:
//
//   <CodeBlock>…</CodeBlock>
//   <CodeOutput>…</CodeOutput>
//       ATTACHED — this is what the code directly above printed. Joins the code block
//       (no top border, negative top margin, bottom-only corners).
//
//   <CodeOutput source="scripts/boosting_cases.py">…</CodeOutput>
//       STANDALONE — a measured result with no code on this page. Gets its own full
//       border. `source` names the script that produced the numbers, for us and for
//       scripts/check-pages.js. It is never shown: a reader cannot open the file
//       (manifold.md part 5). A block pasted as a terminal session keeps its
//       "$ python scripts/..." line in the page source, because the regen guard
//       compares it, and loses it here.
//
// Never use the attached form without a CodeBlock above it: it renders visually
// detached AND publishes a number whose code the reader cannot see.
export function CodeOutput({
  children,
  source,
  label = source ? "measured" : "output",
}: {
  children: React.ReactNode;
  source?: string;
  label?: string;
}) {
  const standalone = Boolean(source);
  const shown = typeof children === "string" ? children.replace(/^\s*\$ (?:python|node) scripts\/.*\n+/, "") : children;
  return (
    <div className={`out ${standalone ? "out-alone" : "out-joined"}`}>
      <div className="out-head"><i />{label}</div>
      <pre>{shown}</pre>
    </div>
  );
}
