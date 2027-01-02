"use client";

import { useState } from "react";
import { LabBox, Choose, Keys, Plot, Slider, Tile, row, say, pct, r2 } from "@/components/labKit";
import data from "@/data/more/waiting.json";

// Who waits for whom? Measured times for a batch of 64 (scripts/more_cases.py, part "waiting"), laid out on a time line.
const D = data as unknown as Record<string, number>;
const PREP = [["prepare, one by one", "row by row"], ["prepare, all at once", "all 64 at once"]] as const, LEARN = [["learn, small", "small network"], ["learn, medium", "medium network"]] as const;
const ms = (v: number) => (v < 10 ? v.toFixed(1) : v.toFixed(0)) + " ms";
export function WhoWaitsLab() {
  const [p, setP] = useState<string>(PREP[0][0]), [l, setL] = useState<string>(LEARN[1][0]), [n, setN] = useState(0), a = D[p], b = D[l], N = Math.max(1, n);
  // nobody helps: prepare, then learn, one after the other. With helpers: batches come every a/n, learning goes on meanwhile.
  const bars: { r: number; from: number; to: number; k: number }[] = [], learnAt: [number, number][] = []; const shown = n === 0 ? 5 : Math.max(6, 3 * n); let free = 0;
  for (let i = 0; i < shown; i++) { if (n === 0) { const s = free; bars.push({ r: 0, from: s, to: s + a, k: i }); learnAt.push([s + a, s + a + b]); free = s + a + b; } else { const w = i % N, s = Math.floor(i / N) * a; bars.push({ r: w, from: s, to: s + a, k: i }); const go = Math.max(free, s + a); learnAt.push([go, go + b]); free = go + b; } }
  const every = n === 0 ? a + b : Math.max(a / n, b), busy = b / every, end = learnAt[shown - 1][1], rows = N + 1, INK = "var(--mark-data)", GO = "var(--mark-space)";
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="how a batch is prepared" value={p} options={PREP} onChange={setP} />
      <div style={{ height: 8 }} />
      <Choose label="network" value={l} options={LEARN} onChange={setL} />
      <div style={{ marginTop: 14 }}><Slider label="helpers that prepare in the background" show={n === 0 ? "none" : n} value={n} min={0} max={8} step={1} onChange={setN} /></div>
      <Keys items={[{ ink: INK, name: "preparing a batch" }, { ink: GO, name: "learning from it" }]} />
      <Plot h={rows * 26 + 34} label="time line of preparing and learning for the first batches">{(w) => {
        const x = (t: number) => 74 + (t / end) * (w - 84);
        return (
          <>
            {Array.from({ length: rows }, (_, i) => <g key={i}><rect x={74} y={i * 26 + 4} width={r2(w - 84)} height={20} rx={5} fill="var(--surface-2)" /><text x={68} y={i * 26 + 18} textAnchor="end" fontSize={12} fill="var(--muted)">{i === rows - 1 ? "learning" : n === 0 ? "preparing" : `helper ${i + 1}`}</text></g>)}
            {bars.map((q) => <rect key={q.k} x={r2(x(q.from))} y={q.r * 26 + 4} width={r2(Math.max(1.5, x(Math.min(q.to, end)) - x(q.from) - 1))} height={20} rx={4} fill={INK} opacity={0.85} />)}
            {learnAt.map(([s, e], k) => <rect key={k} x={r2(x(s))} y={(rows - 1) * 26 + 4} width={r2(Math.max(1.5, x(e) - x(s) - 1))} height={20} rx={4} fill={GO} />)}
            <text x={r2(w - 10)} y={rows * 26 + 20} textAnchor="end" fontSize={12} fill="var(--muted)">{ms(end)}</text><text x={74} y={rows * 26 + 20} fontSize={12} fill="var(--muted)">start</text>
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="the network is busy" value={pct(busy)} color={busy > 0.8 ? "var(--good)" : busy < 0.3 ? "var(--bad)" : undefined} /><Tile label="a new batch every" value={ms(every)} /><Tile label="1,000 batches" value={every < 60 ? `${every.toFixed(0)} s` : `${(every / 60).toFixed(1)} min`} /></div>
      <div role="status" style={say}>{busy > 0.999 ? "The network never waits. From here on, only a faster network or a faster card helps." : busy > 0.6 ? "Nearly there. The network waits only a little." : n === 0 && a > b ? "Most of the time, the network does nothing. A faster card wouldn’t help at all." : `The network still waits. ${a / b > 8 ? "Even eight helpers aren’t enough here. Better make the preparing itself quicker." : "One more helper would shorten it."}`}</div>
    </LabBox>
  );
}
