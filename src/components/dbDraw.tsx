// Tables, table outlines and entity diagrams for the databases track. Like drawings.tsx, everything is
// drawn from short strings, and the checker reads the same strings out of the page (scripts/math_cases.py,
// `rowtable`), so the rows a reader sees are the rows that were checked.
//
//   rows     cols="id* name customer>"   rows="1 Ana 3 | 2 Ben NULL"     * primary key, > foreign key
//   outline  "Order: id*, date, customer>Customer, note?"                ? may be empty
//   fds      "AB -> C, C -> D"   or   "course room -> teacher"

const SKY = "var(--fam, var(--c-metrics))"; // the colour of the track the drawing stands in
const f1 = (v: number) => Math.round(v * 10) / 10;

export const parseCols = (s: string) => s.trim().split(/\s+/).map((c) => ({ name: c.replace(/[*>]/g, ""), key: c.includes("*"), points: c.includes(">") }));
export const parseRows = (s: string) => s.split("|").map((r) => r.trim().split(/\s+/)).filter((r) => r[0] !== "");

export function RowTable({ name, cols, rows, tone, accent = SKY }: { name?: string; cols: string; rows: string; tone?: (row: string[], i: number) => "on" | "gone" | undefined; accent?: string }) {
  const head = parseCols(cols), body = parseRows(rows);
  return (
    <div className="rowtable" style={{ ["--ask" as string]: accent }}>
      {name && <div className="rowtable-name">{name}</div>}
      <table>
        <thead><tr>{head.map((c) => <th key={c.name} scope="col"><span className={c.key ? "is-key" : undefined}>{c.name}</span>{c.points && <span aria-label="points to another table"> ↗</span>}</th>)}</tr></thead>
        <tbody>
          {body.map((r, i) => <tr key={i} className={tone?.(r, i)}>{r.map((v, j) => <td key={j} className={v === "NULL" ? "is-null" : undefined}>{v.replace(/_/g, " ")}</td>)}</tr>)}
          {!body.length && <tr><td colSpan={head.length} className="is-null">no rows</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

/** Several tables side by side, wrapping on a phone. */
export const Tables = ({ children }: { children: React.ReactNode }) => <div className="rowtables">{children}</div>;

/** Table outlines: the columns only. */
export function Outline({ tables, accent = SKY }: { tables: string[]; accent?: string }) {
  return (
    <div className="dbplan" style={{ ["--ask" as string]: accent }}>
      {tables.map((t) => {
        const [name, cols] = t.split(":");
        return (
          <div key={name} className="dbplan-row">
            <b>{name.trim()}</b>
            <span>
              {cols.split(",").map((c) => c.trim()).map((c, i, all) => {
                const [col, to] = c.replace(/[*?]/g, "").split(">");
                return <span key={i} className="dbplan-col"><span className={c.includes("*") ? "is-key" : undefined}>{col}</span>{to && <i> → {to}</i>}{c.includes("?") && <em> may be empty</em>}{i < all.length - 1 && ", "}</span>;
              })}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Fonts draw the four join signs so small that a left join looks like a right one, or lack them. So they are drawn here.
const JOINS: Record<string, string> = { "⋈": "join", "⟕": "left join", "⟖": "right join", "⟗": "full join" };
const JoinSign = ({ sign }: { sign: string }) => (
  <svg role="img" aria-label={JOINS[sign]} viewBox={{ "⋈": "6 0 18 16", "⟕": "0 0 24 16", "⟖": "6 0 24 16", "⟗": "0 0 30 16" }[sign]} style={{ display: "inline-block", height: "0.86em", width: "auto", verticalAlign: "-0.08em", margin: "0 0.12em" }} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M8 2L22 14V2L8 14Z${"⟕⟗".includes(sign) ? "M2 2H8M2 14H8" : ""}${"⟖⟗".includes(sign) ? "M22 2H28M22 14H28" : ""}`} />
  </svg>
);

/** Relational algebra or tuple calculus as text. [ ... ] is drawn as a subscript, and scripts/relational.py
 *  evaluates the same string on the tables beside it. `block` puts it on a line of its own. */
export function Alg({ children, block }: { children: string; block?: boolean }) {
  const parts = children.split(/(\[[^\]]*\]|[⋈⟕⟖⟗])/).map((p, i) => (p.startsWith("[") ? <sub key={i}>{p.slice(1, -1).replace(/ ([=≠<>≤≥]) /g, "\u00a0$1\u00a0")}</sub> : JOINS[p] ? <JoinSign key={i} sign={p} /> : p));
  return block ? <div className="alg alg-block">{parts}</div> : <span className="alg">{parts}</span>;
}

/** Functional dependencies: "AB -> C, C -> D", or with words, "course room -> teacher". scripts/depend.py reads the same
 *  string. `block` puts them on a line of their own, one box for each dependency. */
export function Fds({ children, block }: { children: string; block?: boolean }) {
  const side = (s: string) => { const w = s.trim().split(/\s+/); return w.length === 1 ? w[0] : `{${w.join(", ")}}`; };
  const all = children.split(",").map((d) => d.split("->").map(side).join("\u00a0→\u00a0"));
  return block
    ? <div className="fds">{all.map((d) => <span key={d}>{d}</span>)}</div>
    : <span className="alg">{all.map((d, i) => <span key={d}>{i > 0 && ", "}<span style={{ whiteSpace: d.length < 30 ? "nowrap" : undefined }}>{d}</span></span>)}</span>;
}

// ---- entity diagrams ---------------------------------------------------------------------------

type Kind = "thing" | "weak" | "link" | "owns" | "fact" | "key" | "part" | "many" | "worked" | "isa";
/** kind, label, x, y. Two things with one label get "id#1" and "id#2"; the # part isn't drawn. */
export type ErNode = [Kind, string, number, number];
/** from (the thing), to (the link), label at the thing's end, "total" for a double line */
export type ErLine = [string, string, string?, ("total" | false)?];

const size = (k: Kind, label: string): [number, number] => {
  const n = label.split("#")[0].length;
  if (k === "thing" || k === "weak") return [Math.max(38, n * 4.4 + 13), 18];
  if (k === "link" || k === "owns") return [n * 4.6 + 26, 27];
  if (k === "isa") return [27, 18];
  return [Math.max(22, n * 4 + 13), 16];
};

export function ErDraw({ nodes, lines, w = 420, h, label, max = 520, accent = SKY }: { nodes: ErNode[]; lines: ErLine[]; w?: number; h: number; label: string; max?: number; accent?: string }) {
  const at = Object.fromEntries(nodes.map((n) => [n[1], n]));
  const soft = `color-mix(in srgb, ${accent} 20%, var(--surface))`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ width: "100%", maxWidth: max, height: "auto", display: "block", margin: "14px auto" }}>
      {lines.map(([a, b, card, total], i) => {
        const [ka, , x1, y1] = at[a], [, , x2, y2] = at[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        const [hw, hh] = size(ka, a);
        const out = Math.min(hw / Math.max(Math.abs(ux), 1e-6), hh / Math.max(Math.abs(uy), 1e-6)) + 13;
        const off = total ? 2.4 : 0;
        return (
          <g key={i}>
            {(total ? [-off, off] : [0]).map((o) => <line key={o} x1={f1(x1 - uy * o)} y1={f1(y1 + ux * o)} x2={f1(x2 - uy * o)} y2={f1(y2 + ux * o)} stroke="var(--muted)" strokeWidth={1.7} />)}
            {card && <text x={f1(x1 + ux * out + Math.abs(uy) * 13)} y={f1(y1 + uy * out - Math.abs(ux) * 9 + (Math.abs(uy) > 0.7 ? 5 : 0))} fontSize={15.5} fontWeight={700} textAnchor="middle" fill="var(--ink)">{card}</text>}
          </g>
        );
      })}
      {nodes.map(([k, id, x, y]) => {
        const text = id.split("#")[0], [a, b] = size(k, id), tx = <text x={x} y={y + 5} fontSize={14.5} fontWeight={k === "thing" || k === "weak" ? 700 : 500} textAnchor="middle" fill="var(--ink)">{text}</text>;
        const wide = f1(text.length * 3.7);
        if (k === "thing" || k === "weak") return (
          <g key={id}>
            <rect x={f1(x - a)} y={y - b} width={f1(2 * a)} height={2 * b} rx={3} fill={soft} stroke={accent} strokeWidth={1.8} />
            {k === "weak" && <rect x={f1(x - a + 4)} y={y - b + 4} width={f1(2 * a - 8)} height={2 * b - 8} rx={2} fill="none" stroke={accent} strokeWidth={1.4} />}
            {tx}
          </g>
        );
        if (k === "link" || k === "owns") {
          const dia = (p: number) => `M${f1(x - a + p * 1.9)} ${y}L${x} ${y - b + p}L${f1(x + a - p * 1.9)} ${y}L${x} ${y + b - p}Z`;
          return <g key={id}><path d={dia(0)} fill="var(--surface)" stroke="var(--c-neural)" strokeWidth={1.8} />{k === "owns" && <path d={dia(4)} fill="none" stroke="var(--c-neural)" strokeWidth={1.4} />}{tx}</g>;
        }
        if (k === "isa") return <g key={id}><path d={`M${x} ${y - b}L${x + a} ${y + b}L${x - a} ${y + b}Z`} fill="var(--surface)" stroke="var(--c-neural)" strokeWidth={1.8} /><text x={x} y={y + 13} fontSize={14.5} textAnchor="middle" fill="var(--ink)">is a</text></g>;
        return (
          <g key={id}>
            <ellipse cx={x} cy={y} rx={f1(a)} ry={b} fill="var(--surface)" stroke="var(--muted)" strokeWidth={1.5} strokeDasharray={k === "worked" ? "5 4" : undefined} />
            {k === "many" && <ellipse cx={x} cy={y} rx={f1(a - 4)} ry={b - 3.5} fill="none" stroke="var(--muted)" strokeWidth={1.3} />}
            {tx}
            {(k === "key" || k === "part") && <line x1={f1(x - wide)} x2={f1(x + wide)} y1={y + 8.5} y2={y + 8.5} stroke="var(--ink)" strokeWidth={1.6} strokeDasharray={k === "part" ? "3 3" : undefined} />}
          </g>
        );
      })}
    </svg>
  );
}
