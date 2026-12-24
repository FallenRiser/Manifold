// A dendrogram from a short string: "[[A B 1] C 2.5]" joins A and B at the height 1, and then C at 2.5. The checker reads the
// same string (scripts/alg_cases/hier.py). Works on the server and in labs.

type Node = { name?: string; l?: Node; r?: Node; h: number };

export function parseDendro(s: string): Node {
  const t = s.match(/\[|\]|[^\s[\]]+/g) ?? [];
  let i = 0;
  const node = (): Node => {
    if (t[i] !== "[") return { name: t[i++], h: 0 };
    i++;
    const l = node(), r = node(), h = Number(t[i++]);
    i++; // the closing bracket
    return { l, r, h };
  };
  return node();
}

const f1 = (v: number) => Math.round(v * 10) / 10;

export function Dendro({ t, label, ticks, cut, accent = "var(--mark-clustering)", max = 420, width = 300, height = 150, ink }: {
  t: string;
  /** what the picture shows, for screen readers */
  label: string;
  /** numbers written along the height */
  ticks: number[];
  /** a dashed line at this height */
  cut?: number;
  accent?: string;
  max?: number;
  width?: number;
  height?: number;
  /** colour of a leaf's name */
  ink?: (name: string) => string;
}) {
  const root = parseDendro(t), leaves: string[] = [];
  const count = (n: Node): number => (n.name !== undefined ? 1 : count(n.l!) + count(n.r!));
  const n = count(root), top = Math.max(root.h, cut ?? 0, ...ticks), L = 34, W = width, H = height;
  const X = (i: number) => f1(L + ((i + 0.5) * (W - L - 6)) / n), Y = (h: number) => f1(H - (h / top) * (H - 12));
  const lines: string[] = [];
  const draw = (m: Node): number => {
    if (m.name !== undefined) { leaves.push(m.name); return X(leaves.length - 1); }
    const a = draw(m.l!), b = draw(m.r!), y = Y(m.h);
    lines.push(`M${a} ${Y(m.l!.h)}V${y}H${b}V${Y(m.r!.h)}`);
    return f1((a + b) / 2);
  };
  draw(root);
  return (
    <svg viewBox={`0 0 ${W} ${H + 26}`} role="img" aria-label={label} style={{ display: "block", width: "100%", maxWidth: max, height: "auto", margin: "10px auto" }}>
      <path d={ticks.map((v) => `M${L} ${Y(v)}H${W}`).join("")} stroke="var(--border)" strokeWidth={0.9} />
      {ticks.map((v) => <text key={v} x={L - 7} y={Y(v) + 5} fontSize={15.2} textAnchor="end" fill="var(--muted)">{v}</text>)}
      <path d={lines.join("")} fill="none" stroke={accent} strokeWidth={2.4} strokeLinejoin="round" />
      {cut !== undefined && <path d={`M${L} ${Y(cut)}H${W}`} stroke="var(--ink)" strokeWidth={2} strokeDasharray="6 5" />}
      {leaves.map((v, i) => <text key={i} x={X(i)} y={H + 19} fontSize={15.5} fontWeight={650} textAnchor="middle" fill={ink?.(v) ?? "var(--ink)"}>{v}</text>)}
    </svg>
  );
}
