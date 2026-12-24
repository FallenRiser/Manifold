import { M, MathBlock } from "@/components/Math";
import { letters, parse, rowsOf, tex, truth } from "@/lib/logic";

// A formula from plain text: <Fo>{"P -> ~Q"}</Fo>. The grammar is in src/lib/logic.ts. The checker reads the same text.
export const Fo = ({ children, block }: { children: string; block?: boolean }) => (block ? <MathBlock>{tex(children)}</MathBlock> : <M>{tex(children)}</M>);

/** A truth table for some formulas over the same letters. Each column is worked out here, none is typed. */
export function TruthTable({ of, names, mark, accent = "var(--c-theory)" }: {
  of: string[];
  /** the letters, if some don't occur in the formulas */
  names?: string[];
  /** true for a row that should be tinted, from the letters that are true in it */
  mark?: (on: string[]) => boolean;
  accent?: string;
}) {
  const fs = of.map(parse), vars = names ?? [...new Set(fs.flatMap(letters))].sort(), rows = rowsOf(vars);
  const cell: React.CSSProperties = { padding: "5px 13px", textAlign: "center", borderBottom: "1px solid var(--border)" };
  return (
    <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
      <table style={{ borderCollapse: "collapse", fontSize: 14.5, color: "var(--ink)" }}>
        <thead><tr>{[...vars, ...of].map((h, i) => <th key={i} style={{ ...cell, borderBottom: "1.5px solid var(--border-strong)", borderLeft: i === vars.length ? "1.5px solid var(--border-strong)" : undefined, whiteSpace: "nowrap" }}><M>{tex(h)}</M></th>)}</tr></thead>
        <tbody>
          {rows.map((on, r) => (
            <tr key={r} style={{ background: mark?.(on) ? `color-mix(in srgb, ${accent} 18%, transparent)` : undefined }}>
              {vars.map((v) => <td key={v} style={{ ...cell, color: on.includes(v) ? "var(--ink)" : "var(--muted)" }}>{on.includes(v) ? "T" : "F"}</td>)}
              {fs.map((f, i) => { const t = truth(f, on); return <td key={i} style={{ ...cell, fontWeight: 650, borderLeft: i === 0 ? "1.5px solid var(--border-strong)" : undefined, color: t ? accent : "var(--muted)" }}>{t ? "T" : "F"}</td>; })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
