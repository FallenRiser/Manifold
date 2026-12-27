import Link from "next/link";
import { fieldOf } from "@/lib/families";

// How to answer a question on this page quickly: what you see and the move it asks for, what to know by heart, and what
// usually goes wrong. It stands before the worked examples. The rules must have been taught above it, with their reasons.

export function FastRoute({ moves, heart, careful, sheet, accent = "var(--fam, var(--c-fundamentals))" }: {
  /** [what the question looks like, what to do] */
  moves: [React.ReactNode, React.ReactNode][];
  heart?: React.ReactNode[];
  careful?: React.ReactNode[];
  /** the one-page summary of the subject */
  sheet?: { href: string; label: string };
  accent?: string;
}) {
  const col: React.CSSProperties = { flex: "1 1 250px", minWidth: 0 };
  const head = (t: string) => <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)", marginBottom: 6 }}>{t}</div>;
  const list = (items: React.ReactNode[]) => (
    <ul style={{ margin: 0, paddingLeft: "1.15em" }}>
      {items.map((x, i) => <li key={i} style={{ margin: "0 0 6px", fontSize: 15.5, lineHeight: 1.6 }}>{x}</li>)}
    </ul>
  );
  return (
    <section className="fast" aria-label="Fast route" style={{ ["--ask" as string]: accent, background: fieldOf(accent), borderRadius: 18, padding: "18px 20px 16px", margin: "1.9rem 0" }}>
      <div className="ask-label" style={{ marginBottom: 10 }}>Fast route</div>
      {moves.map(([see, go], i) => (
        <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "2px 22px", padding: "9px 0", borderTop: i ? "1px solid color-mix(in srgb, var(--ask) 26%, transparent)" : undefined, fontSize: 15.5, lineHeight: 1.6 }}>
          <div style={{ flex: "1 1 210px", minWidth: 0, fontWeight: 600, color: "var(--ink)" }}>{see}</div>
          <div style={{ flex: "2 1 280px", minWidth: 0, color: "var(--ink)" }}>{go}</div>
        </div>
      ))}
      {(heart || careful) && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 26px", marginTop: 14, paddingTop: 14, borderTop: "1px solid color-mix(in srgb, var(--ask) 26%, transparent)", color: "var(--ink)" }}>
          {heart && <div style={col}>{head("Know by heart")}{list(heart)}</div>}
          {careful && <div style={col}>{head("What goes wrong")}{list(careful)}</div>}
        </div>
      )}
      {sheet && <p style={{ margin: "12px 0 0", fontSize: 14.5, color: "var(--muted)" }}>The whole subject on one page: <Link href={sheet.href} style={{ color: "var(--ask)", fontWeight: 600 }}>{sheet.label}</Link>.</p>}
    </section>
  );
}
