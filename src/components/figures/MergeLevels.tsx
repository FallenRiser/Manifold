// Merge sort on eight numbers, all of it: three rows of cutting, then three rows of joining. The joins are
// really carried out here and their comparisons counted, so the numbers on the right are not typed.

const LIST = [5, 2, 8, 1, 7, 3, 6, 4];
const CELL = 31, GAP = 11, ROW = 45, W = 8 * CELL + 7 * GAP, LABEL = 116;

function join(a: number[], b: number[]) {
  const out: number[] = [];
  let i = 0, j = 0, looks = 0;
  while (i < a.length && j < b.length) { looks++; out.push(a[i] <= b[j] ? a[i++] : b[j++]); }
  return { out: [...out, ...a.slice(i), ...b.slice(j)], looks };
}

export function MergeLevels({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const rows: { size: number; v: number[]; note: string; joined: boolean }[] = [8, 4, 2, 1].map((size, i) => ({ size, v: LIST, note: ["the list", "cut", "cut again", "single items"][i], joined: false }));
  let v = LIST, total = 0;
  for (const size of [1, 2, 4]) {
    let looks = 0;
    const next: number[] = [];
    for (let i = 0; i < v.length; i += 2 * size) { const m = join(v.slice(i, i + size), v.slice(i + size, i + 2 * size)); next.push(...m.out); looks += m.looks; }
    v = next; total += looks;
    rows.push({ size: 2 * size, v, note: `${looks} comparisons`, joined: true });
  }
  // blocks stand apart and every row is centred, so a cut opens a gap and a join closes it
  const x = (i: number, size: number) => (W - 8 * CELL - (8 / size - 1) * GAP) / 2 + i * CELL + Math.floor(i / size) * GAP;
  return (
    <figure style={{ margin: "1.6rem 0" }}>
      <svg viewBox={`-2 0 ${W + LABEL + 2} ${rows.length * ROW}`} style={{ display: "block", width: "100%", maxWidth: 540, height: "auto", margin: "0 auto" }} role="img" aria-label="5 2 8 1 7 3 6 4 is cut into halves, quarters and single numbers, then joined into sorted pairs, sorted fours and one sorted list">
        {rows.map((r, k) => (
          <g key={k}>
            {Array.from({ length: 8 / r.size }, (_, b) => (
              <rect key={b} x={x(b * r.size, r.size)} y={k * ROW + 4} width={r.size * CELL} height={34} rx={9} strokeWidth={1.6}
                fill={r.joined ? `color-mix(in srgb, ${accent} ${12 + 6 * (k - 3)}%, var(--surface))` : "var(--surface)"} stroke={r.joined ? accent : "var(--border-strong)"} />
            ))}
            {r.v.map((n, i) => (
              <text key={i} x={x(i, r.size) + CELL / 2} y={k * ROW + 26.5} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily="ui-monospace, monospace" fill="var(--ink)">{n}</text>
            ))}
            <text x={W + 14} y={k * ROW + 26} fontSize={14.5} fill={r.joined ? "var(--ink)" : "var(--muted)"}>{r.note}</text>
          </g>
        ))}
      </svg>
      <figcaption style={{ fontSize: 14, color: "var(--muted)", textAlign: "center", marginTop: 8 }}>
        Cutting compares nothing. All the work is in the joins: {total} comparisons here, the most eight items can need.
      </figcaption>
    </figure>
  );
}
