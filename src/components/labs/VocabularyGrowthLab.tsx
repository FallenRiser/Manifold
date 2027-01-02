"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, num, pathOf } from "@/components/labKit";
import facts from "@/data/textFacts.json";

// How many different words turn up as you read on: measured at eight points on the forum messages (scripts/text_cases.py),
// and joined on scales where every step is ten times the last.

export const GROW = facts.count.growth as [number, number][];
const lg = Math.log10;
/** different words after n words, between the measured points along straight pieces of the log-log line */
export const kinds = (n: number) => { let i = 1; while (i < GROW.length - 1 && GROW[i][0] < n) i++; const [a, b] = GROW[i - 1], [c, d] = GROW[i], u = (lg(n) - lg(a)) / (lg(c) - lg(a)); return 10 ** (lg(b) + u * (lg(d) - lg(b))); };
export const fresh = (n: number) => { const m = Math.max(n - 1000, GROW[0][0]); return n <= GROW[0][0] ? GROW[0][1] : ((kinds(n) - kinds(m)) / (n - m)) * 1000; };
const MAX = lg(GROW[GROW.length - 1][0]);
const tidy = (v: number) => { const p = 10 ** Math.max(0, Math.floor(lg(v)) - 1); return Math.round(v / p) * p; };

export function VocabularyGrowthLab() {
  const [e, setE] = useState(4);
  const n = Math.min(10 ** e, GROW[GROW.length - 1][0]), k = kinds(n), f = fresh(n), H = 290, box = { l: 58, t: 26, b: H - 44 };
  const ticks = [1000, 10000, 100000, 1000000], short = (v: number) => (v >= 1e6 ? `${v / 1e6} million` : num(v));
  return (
    <LabBox>
      <Slider label="words read so far" show={num(tidy(n))} value={e} min={3} max={r2(MAX)} step={0.01} onChange={setE} />
      <Plot h={H} label="Different words against words read, both on scales of ten" style={{ marginTop: 8 }}>
        {(w) => {
          const r = w - 14, x = (v: number) => box.l + ((lg(v) - 3) / (MAX - 3)) * (r - box.l), y = (v: number) => box.b - ((lg(v) - 2.4) / 2.6) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={{ ...box, r }} xs={w < 420 ? [1000, 100000] : ticks} ys={[1000, 10000, 100000]} fx={short} fy={num} xName="words read" yName="different words" />
              <path d={pathOf([[x(1000), y(1000)], [x(100000), y(100000)]])} fill="none" stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 5" />
              <text x={r2(x(21000))} y={r2(y(38000))} fontSize={12.5} fill="var(--muted)" textAnchor="end">if every word were new</text>
              <path d={pathOf(GROW.map(([a, b]) => [x(a), y(b)] as const))} fill="none" stroke="var(--lab)" strokeWidth={3} strokeLinejoin="round" />
              {GROW.map(([a, b]) => <circle key={a} cx={r2(x(a))} cy={r2(y(b))} r={4} fill="var(--surface)" stroke="var(--lab)" strokeWidth={2} />)}
              <circle cx={r2(x(n))} cy={r2(y(k))} r={7.5} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={2} />
            </>
          );
        }}
      </Plot>
      <div style={row}>
        <Tile label="different words" value={num(tidy(k))} />
        <Tile label="new ones among the last 1,000" value={Math.round(f)} />
      </div>
      <div role="status" style={say}>{n < 5000 ? "At the start, nearly every second word is new." : n > 1.5e6 ? "After two million words, new ones still keep coming." : "The curve bends below the dashed line, but it never goes flat."}</div>
    </LabBox>
  );
}
