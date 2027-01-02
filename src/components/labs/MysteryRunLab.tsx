"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Tile, row, say, r2 } from "@/components/labKit";
import facts from "@/data/practiceFacts.json";

// Seven runs on one single batch of 32 digits, each with another fault, or none. Which is which?
// (scripts/practice_cases.py, part "batch": of five starts, the one that ends in the middle)

export const B = facts.batch as unknown as Record<string, { curve: number[]; first: number; end: number }>;
export const CASES: { key: string; name: string; why: string }[] = [
  { key: "healthy", name: "nothing’s wrong", why: "The loss dives to nearly 0, by a factor of thousands. That’s how it must look. A network with 3,000 weights can learn 32 pictures by heart without any trouble." },
  { key: "steps 100 times too small", name: "steps far too small", why: "A calm, almost straight line, slightly downhill. It’s learning, only you’d wait for weeks. Try ten times larger steps." },
  { key: "steps 100 times too large", name: "steps far too large", why: "It leaps up at once, far out of the picture, and when it comes back, most units are dead. When the first steps make it worse, the steps are too large." },
  { key: "labels mixed anew each time", name: "labels don’t belong to the pictures", why: "It falls a little and then hangs just above 2, trembling. The network has learned how frequent each digit is, and there’s nothing more to learn if the labels change all the time." },
  { key: "all weights start at 0", name: "all weights start at 0", why: "It starts at exactly 2.303, because without weights every digit gets the same chance. Then it glides down very smoothly and very slowly. All units are the same, and only the bias of the last layer learns. It also knows only how frequent each digit is." },
  { key: "gradient cut off", name: "gradient cut off below the last layer", why: "It falls nicely, but slowly, and stays far from 0. Only the last layer learns, on top of random units. A forgotten detach() or a frozen layer does this." },
  { key: "ReLU after the last layer", name: "a ReLU after the last layer", why: "It learns something and then gets stuck, each start at another height. Scores below 0 are cut off, so some digits can never win or never be ruled out." },
];
export const ORDER = [3, 0, 5, 1, 6, 2, 4];               // the order in which they turn up

export function MysteryRunLab() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [won, setWon] = useState(0);
  const at = ORDER[n], c = B[CASES[at].key].curve, H = 260, done = pick !== null;
  const go = () => { setN((n + 1) % ORDER.length); setPick(null); if (n + 1 === ORDER.length) setWon(0); };
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--muted)", marginBottom: 8 }}><span>Run {n + 1} of {ORDER.length}</span><span>{won} right so far</span></div>
      <Plot h={H} label={`Loss of run ${n + 1} on one batch, over 200 steps`}>
        {(w) => { const r = w - 8, x = (v: number) => 36 + (v / 200) * (r - 36), y = (v: number) => 14 + (1 - v / 3.2) * (H - 58), out = c.findIndex((v) => v > 3.2); return <><Axes x={x} y={y} box={{ l: 36, r, t: 14, b: H - 44 }} xs={[0, 50, 100, 150, 200]} ys={[0, 1, 2, 3]} xName="steps, loss upwards" /><line x1={36} x2={r} y1={r2(y(2.303))} y2={r2(y(2.303))} stroke="var(--ink)" strokeDasharray="4 4" opacity={0.6} /><text x={r - 6} y={r2(y(2.303) - 7)} textAnchor="end" fontSize={12} fill="var(--muted)">pure guessing, 2.30</text><path key={n} d={c.map((v, i) => `${i ? "L" : "M"}${r2(x(i * 2))} ${r2(y(Math.min(3.2, v)))}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={2.4} strokeLinejoin="round" style={{ animation: "rise-small var(--t-3) var(--glide)" }} />{out >= 0 && <text x={r2(x(out * 2) + 9)} y={28} fontSize={12} fill="var(--ink)">up to {Math.max(...c).toFixed(0)}</text>}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="at the first step" value={B[CASES[at].key].first.toFixed(3)} /><Tile label="after 200 steps" value={B[CASES[at].key].end.toFixed(B[CASES[at].key].end < 0.1 ? 4 : 2)} /></div>
      <div style={{ fontSize: 14, margin: "12px 0 7px" }}>What’s wrong here?</div>
      <div className="picks" role="group" aria-label="the cause">
        {CASES.map((q, i) => { const right = done && i === at, wrong = done && pick === i && i !== at; return <button key={q.key} className="pick" disabled={done} aria-pressed={pick === i} onClick={() => { setPick(i); if (i === at) setWon(won + 1); }} style={{ background: right ? "color-mix(in srgb, var(--good) 22%, var(--surface))" : wrong ? "color-mix(in srgb, var(--bad) 20%, var(--surface))" : "var(--surface-2)", opacity: done && !right && !wrong ? 0.55 : 1 }}>{q.name}</button>; })}
      </div>
      <div role="status" style={say}>{!done ? "Look at three things: does it start near 2.30, does it get close to 0, and is the line calm or trembling? The two numbers help." : <><b style={{ color: pick === at ? "var(--good)" : "var(--bad)" }}>{pick === at ? "Right. " : `No, it was “${CASES[at].name}”. `}</b>{CASES[at].why}</>}</div>
      {done && <button onClick={go} className="pick" style={{ marginTop: 10, background: "var(--surface-2)" }}>{n + 1 === ORDER.length ? "From the beginning" : "Next run"}</button>}
    </LabBox>
  );
}
