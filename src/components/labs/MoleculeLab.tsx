"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, Plot, Axes, row, say, r2, signed } from "@/components/labKit";
import { friendsOf, MOLECULES, type Molecule } from "@/lib/friends";

// 39 alkanes: chains and trees of carbon atoms. Their boiling points, and what a small graph network guesses for each one that was
// left out in training (scripts/graph_cases.py, part "molecules").

/** a layout for a small tree: the longest chain lies flat, everything else goes up or down */
export function layout(m: Molecule) {
  const F = friendsOf(m.n, m.edges), at = Array.from({ length: m.n }, () => [0, 0]); let chain = 1; while (chain < m.n && F[chain - 1].includes(chain)) chain++;
  for (let i = 0; i < chain; i++) at[i] = [i, i % 2 ? 0.28 : -0.28];
  const used = new Map<number, number>();
  for (let i = chain; i < m.n; i++) { const p = Math.min(...F[i]), first = p < chain, k = used.get(p) ?? 0; used.set(p, k + 1); const up = first ? (p % 2 ? 1 : -1) * (k ? -1 : 1) : Math.sign(at[p][1]); at[i] = [at[p][0] + (first ? 0 : 0.5), at[p][1] + up * 0.95]; }
  return at;
}

export function MoleculeLab() {
  const M = MOLECULES(), [i, setI] = useState(12), m = M[i], at = useMemo(() => layout(m), [m]), xs = at.map((p) => p[0]), wide = Math.max(...xs) - Math.min(...xs), H = 210, off = m.guess === null ? null : m.guess - m.boils;
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="which molecule" show={m.name} value={i} min={0} max={M.length - 1} step={1} onChange={setI} />
      <Plot h={H} label={`${m.name}: ${m.n} carbon atoms`} style={{ marginTop: 11 }}>
        {(w) => { const s = Math.min(62, (w - 60) / Math.max(1, wide + 0.6)), x = (v: number) => r2(w / 2 + (v - Math.min(...xs) - wide / 2) * s), y = (v: number) => r2(H / 2 + v * s); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{m.edges.map(([a, b]) => <line key={`${a} ${b}`} x1={x(at[a][0])} y1={y(at[a][1])} x2={x(at[b][0])} y2={y(at[b][1])} stroke="var(--border-strong)" strokeWidth={5} strokeLinecap="round" />)}{at.map(([a, b], k) => <g key={k}><circle cx={x(a)} cy={y(b)} r={15} fill="var(--lab)" /><text x={x(a)} y={r2(y(b) + 4.6)} fontSize={13} fontWeight={700} textAnchor="middle" fill="#111">C</text></g>)}</>; }}
      </Plot>
      <Plot h={230} label="Boiling point against the number of carbon atoms" style={{ marginTop: 14 }}>
        {(w) => { const r = w - 12, x = (v: number) => 52 + ((v - 0.5) / 8) * (r - 52), y = (v: number) => 26 + ((140 - v) / 320) * (230 - 68); return <><Axes x={x} y={y} box={{ l: 52, r, t: 26, b: 230 - 42 }} xs={[1, 2, 3, 4, 5, 6, 7, 8]} ys={[-100, 0, 100]} fy={(v) => `${signed(v, 0)}°`} xName="carbon atoms" yName="boiling point in °C" />{M.map((q, k) => <circle key={k} cx={r2(x(q.n))} cy={r2(y(q.boils))} r={k === i ? 7.5 : 4} fill={k === i ? "var(--mark-neural)" : "var(--lab)"} opacity={k === i ? 1 : 0.55} onClick={() => setI(k)} style={{ cursor: "pointer" }} />)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}><Tile label="boils at" value={`${signed(m.boils, 1)} °C`} /><Tile label="the network’s guess" value={m.guess === null ? "not asked" : `${signed(m.guess, 1)} °C`} note={off === null ? "too small to leave out" : `off by ${Math.abs(off).toFixed(1)}`} color={off !== null && Math.abs(off) > 6 ? "var(--bad)" : undefined} /><Tile label="sum of all distances" value={m.distances} note="in steps between two atoms" /></div>
      <div role="status" style={say}>{m.edges.length === m.n - 1 && Math.max(...friendsOf(m.n, m.edges).map((f) => f.length)) <= 2 ? "A plain chain. Among all molecules with equally many atoms, the chain boils latest." : Math.max(...friendsOf(m.n, m.edges).map((f) => f.length)) === 4 ? "One atom has four neighbours. Such compact balls touch each other less, and they boil earlier." : "A chain with branches. Compare it with others of the same size: the more it branches, the earlier it boils."}</div>
    </LabBox>
  );
}
