"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, doIt, row, say, pct, r2 } from "@/components/labKit";

// Six pages and their links. A reader clicks about at random; how often are they where? One step is worked out exactly.
const NAME = "ABCDEF", AT = [[0.18, 0.2], [0.52, 0.12], [0.84, 0.3], [0.8, 0.74], [0.45, 0.86], [0.14, 0.68]];
const SETS: Record<string, [number, number][]> = {
  "a small web": [[0, 1], [0, 2], [1, 2], [2, 0], [3, 2], [3, 4], [4, 5], [5, 4], [4, 2]],
  "a dead end": [[0, 1], [1, 2], [0, 2], [3, 2], [4, 3], [5, 0], [4, 5]],
  "two that only link each other": [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 4]],
};
export function step(L: [number, number][], p: number[], jump: number) {
  const out = p.map((_, i) => L.filter(([a]) => a === i).map(([, b]) => b)), q = p.map(() => jump / p.length);
  out.forEach((o, i) => (o.length ? o.forEach((j) => { q[j] += ((1 - jump) * p[i]) / o.length; }) : p.forEach((_, j) => { q[j] += ((1 - jump) * p[i]) / p.length; })));
  return q;
}
export const after = (L: [number, number][], n: number, jump: number, from = 0) => { let p: number[] = NAME.split("").map((_, i) => (i === from ? 1 : 0)); for (let k = 0; k < n; k++) p = step(L, p, jump); return p; };
export function WebWalkLab() {
  const [s, setS] = useState("a small web"), [n, setN] = useState(0), [jump, setJump] = useState(0.15), L = SETS[s], p = after(L, n, jump), end = after(L, 400, jump), near = p.every((v, i) => Math.abs(v - end[i]) < 0.005), order = end.map((v, i) => [v, i] as const).sort((a, b) => b[0] - a[0]), into = NAME.split("").map((_, i) => L.filter(([, b]) => b === i).length);
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="which web" value={s} options={Object.keys(SETS).map((k) => [k, k] as const)} onChange={(k) => { setS(k); setN(0); }} />
      <div style={{ ...row, alignItems: "center", margin: "12px 0" }}>
        <button type="button" style={doIt} onClick={() => setN(n + 1)}>One click</button>
        <button type="button" className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setN(n + 20)}>20 clicks</button>
        <button type="button" className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setN(0)}>Start at A again</button>
        <Slider label="chance to give up and open any page" show={pct(jump)} value={jump} min={0} max={0.5} step={0.05} onChange={setJump} />
      </div>
      <Plot h={280} label={`Six pages after ${n} clicks: ${p.map((v, i) => `${NAME[i]} ${pct(v)}`).join(", ")}`}>{(w) => {
        const X = (i: number) => r2(AT[i][0] * w), Y = (i: number) => r2(AT[i][1] * 280), R = (i: number) => 21 + 27 * Math.sqrt(p[i]);
        return (
          <>
            <defs><marker id="ww" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)" /></marker></defs>
            {L.map(([a, b], k) => { const dx = X(b) - X(a), dy = Y(b) - Y(a), d = Math.hypot(dx, dy) || 1, both = L.some(([c, e]) => c === b && e === a) ? 7 : 0, ox = (-dy / d) * both, oy = (dx / d) * both; return <line key={k} x1={r2(X(a) + (dx / d) * R(a) + ox)} y1={r2(Y(a) + (dy / d) * R(a) + oy)} x2={r2(X(b) - (dx / d) * (R(b) + 4) + ox)} y2={r2(Y(b) - (dy / d) * (R(b) + 4) + oy)} stroke="var(--muted)" strokeWidth={1.8} markerEnd="url(#ww)" />; })}
            {p.map((v, i) => <g key={i}><circle cx={X(i)} cy={Y(i)} r={r2(R(i))} fill="var(--lab)" fillOpacity={r2(0.25 + 0.6 * Math.min(1, v * 1.6))} stroke="var(--lab)" strokeWidth={2} /><text x={X(i)} y={Y(i) - 1} textAnchor="middle" fontSize={15} fontWeight={750} fill="var(--ink)">{NAME[i]}</text><text x={X(i)} y={Y(i) + 13} textAnchor="middle" fontSize={11.5} fill="var(--ink)">{pct(v)}</text></g>)}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="clicks" value={n} note={near ? "it hardly changes any more" : "still moving"} /><Tile label="in the long run, first" value={`${NAME[order[0][1]]}, ${pct(order[0][0])}`} /><Tile label="most links pointing to it" value={into.map((v, i) => [v, i]).filter(([v]) => v === Math.max(...into)).map(([, i]) => NAME[i]).join(", ")} note={`${Math.max(...into)} links`} /></div>
      <div role="status" style={say}>{jump === 0 && s === "two that only link each other" ? "Without giving up, the reader is caught: whoever reaches E and F never gets out, and the other pages end at 0." : near ? "The shares have settled. From now on, as many readers leave a page with each click as arrive at it." : "The reader started at A. Each click hands the share of a page on to the pages it links to, in equal parts."}</div>
    </LabBox>
  );
}
