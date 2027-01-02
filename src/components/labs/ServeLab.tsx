"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, r2, num } from "@/components/labKit";
import facts from "@/data/practiceFacts.json";

// Requests arrive one after the other. Answer each at once, or wait a moment and answer several together?
// The times for one batch are measured on one processor core (scripts/practice_cases.py, part "serve").

export const S = facts.serve as unknown as { sizes: number[]; ms: number[] };
/** milliseconds for a batch of n, between two measured sizes on a straight line */
export function cost(n: number) { const i = S.sizes.findIndex((s) => s >= n); if (i <= 0) return S.ms[0]; const a = S.sizes[i - 1], b = S.sizes[i]; return S.ms[i - 1] + ((n - a) / (b - a)) * (S.ms[i] - S.ms[i - 1]); }
/** requests at an even pace; a batch leaves when it is full or when its first request has waited long enough, and one batch runs at a time */
export function run(perSecond: number, most: number, wait: number, N = 1500) {
  const at = Array.from({ length: N }, (_, i) => (i * 1000) / perSecond), done: number[] = [], sizes: number[] = []; let free = 0, i = 0;
  while (i < N) {
    let go = Math.max(free, at[i] + wait); const full = i + most - 1 < N ? at[i + most - 1] : Infinity; go = Math.max(free, Math.min(go, full));
    let n = 0; while (i + n < N && n < most && at[i + n] <= go + 1e-9) n++;
    n = Math.max(n, 1); const end = go + cost(n); for (let k = 0; k < n; k++) done.push(end - at[i + k]); sizes.push(n); free = end; i += n;
  }
  const s = [...done].sort((a, b) => a - b), late = done.slice(-200).reduce((a, b) => a + b, 0) / 200, early = done.slice(200, 400).reduce((a, b) => a + b, 0) / 200;
  return { mid: s[Math.floor(N / 2)], slow: s[Math.floor(N * 0.95)], size: N / sizes.length, jam: late > early * 1.6 + 2 };
}

export function ServeLab() {
  const [p, setP] = useState(12);
  const [m, setM] = useState(0);
  const [w, setW] = useState(2);
  const per = Math.round(2 ** (p / 1) / 10) * 10, most = 2 ** m, q = run(per, most, most === 1 ? 0 : w), one = 1000 / cost(1), full = (1000 * most) / cost(most);
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="requests in a second" show={num(per)} value={p} min={8} max={16} step={0.5} onChange={setP} />
        <Slider label="answer at most so many together" show={most} value={m} min={0} max={8} step={1} onChange={setM} />
        <Slider label="wait at most for others" show={`${w} ms`} value={w} min={0} max={20} step={1} onChange={setW} disabled={most === 1} />
      </div>
      <div style={{ margin: "16px 0 4px", fontSize: 13.5 }}>what this machine can answer in a second, with batches of {most}</div>
      <div style={{ position: "relative", height: 34, background: "var(--surface-2)", borderRadius: 9, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, width: `${r2(Math.min(100, (100 * Math.log2(full / 200)) / 10))}%`, background: full >= per ? "var(--good)" : "var(--bad)", opacity: 0.75, transition: "width var(--t-2) var(--glide)" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${r2(Math.min(99.4, Math.max(0, (100 * Math.log2(per / 200)) / 10)))}%`, borderLeft: "3px solid var(--ink)" }} />
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>black line: what’s asked of it. Each tenth of the bar is a doubling</div>
      <div style={{ ...row, marginTop: 13 }}>
        <Tile label="it can answer" value={num(Math.round(full / 10) * 10)} note={`a second. One by one: ${num(Math.round(one / 10) * 10)}`} color={full >= per ? "var(--good)" : "var(--bad)"} />
        <Tile label="in the middle, people wait" value={q.jam ? "longer and longer" : `${q.mid.toFixed(1)} ms`} color={q.jam ? "var(--bad)" : undefined} />
        <Tile label="the slowest 5% wait" value={q.jam ? "–" : `${q.slow.toFixed(1)} ms or more`} />
        <Tile label="in a batch, on average" value={q.size.toFixed(1)} />
      </div>
      <div role="status" style={say}>{q.jam ? "More come in than can be answered, so the queue grows without end. Answer more of them together." : most === 1 ? "Everybody is served at once. As long as the machine keeps up, nothing is faster." : q.size < 1.5 ? "Hardly anybody comes while it waits. So the waiting only costs time and brings nothing." : "Everybody waits a little, and so the machine gets far more done."}</div>
    </LabBox>
  );
}
