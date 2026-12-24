"use client";

import { useMemo, useState } from "react";
import { aloneGiven, dice, drawWorld, given, parseNet, weightOf, type World } from "@/lib/bayes";
import { ROAD } from "@/lib/roadNet";

// Three ways to estimate the chance of rain from mornings drawn at random: throw away what doesn't fit, weigh every morning, or walk
// from one fitting morning to the next. Each line is a real run, and the dashed line is the exact answer from the tables.

const ORCHID = "var(--c-theory)", net = parseNet(ROAD);
const CASES: Record<string, { say: string; seen: World }> = {
  "you’re late": { say: "late", seen: { L: true } },
  "late, umbrellas dry": { say: "late and the umbrellas dry", seen: { L: true, U: false } },
  "late, dry, road works": { say: "late, the umbrellas dry, and road works on the way", seen: { L: true, U: false, W: true } },
};
const METHODS = [
  { key: "reject", name: "throw away", ink: "var(--c-neural)" },
  { key: "weigh", name: "weigh", ink: ORCHID },
  { key: "walk", name: "walk (Gibbs)", ink: "var(--c-metrics)" },
] as const;
const MOST = 5000, W = 340, H = 190, L = 40, T = 12, B = 160;
const f1 = (v: number) => Math.round(v * 10) / 10;

/** for every n up to MOST, the estimate after n mornings, and what they were worth */
function run(seen: World, seed: number) {
  const hidden = net.map((v) => v.name).filter((v) => !(v in seen));
  const est = { reject: [] as (number | null)[], weigh: [] as (number | null)[], walk: [] as (number | null)[] }, kept: number[] = [];
  let u = dice(seed), k = 0, rain = 0;
  for (let i = 0; i < MOST; i++) {
    const { w } = drawWorld(net, {}, u);
    if (Object.entries(seen).every(([v, b]) => w[v] === b)) { k++; if (w.R) rain++; }
    kept.push(k); est.reject.push(k ? rain / k : null);
  }
  u = dice(seed + 1000);
  let all = 0, wet = 0;
  for (let i = 0; i < MOST; i++) { const { w, weight } = drawWorld(net, seen, u); all += weight; if (w.R) wet += weight; est.weigh.push(all ? wet / all : null); }
  u = dice(seed + 2000);
  const now: World = { ...Object.fromEntries(hidden.map((v) => [v, u() < 0.5])), ...seen };
  let r = 0;
  for (let i = 0; i < MOST; i++) { const v = hidden[i % hidden.length]; now[v] = u() < aloneGiven(net, v, now); if (now.R) r++; est.walk.push(r / (i + 1)); }
  return { est, kept };
}

export function ManyMorningsLab() {
  const [name, setName] = useState(Object.keys(CASES)[0]);
  const [n, setN] = useState(100);
  const [seed, setSeed] = useState(1);
  const c = CASES[name], exact = given(net, "R", c.seen), rate = weightOf(net, c.seen), { est, kept } = useMemo(() => run(c.seen, seed), [c.seen, seed]);
  // the axis counts in equal factors: 1, 10, 100, 1000
  const X = (i: number) => f1(L + ((W - L - 10) * Math.log10(i)) / Math.log10(MOST)), Y = (v: number) => f1(B - (B - T) * v);
  const line = (e: (number | null)[]) => {
    let d = "", up = false, last = -9;
    for (let i = 1; i <= n; i++) { const v = e[i - 1], x = X(i); if (v === null) { up = false; continue; } if (i < n && x - last < 1.4) continue; d += `${up ? "L" : "M"}${x} ${Y(v)}`; up = true; last = x; }
    return d;
  };
  const pc = (v: number | null) => (v === null ? "nothing yet" : (100 * v).toFixed(1) + "%");
  return (
    <div className="not-prose">
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>What you&rsquo;ve seen. How likely is rain?</div>
      <div className="picks" style={{ ["--ask" as string]: ORCHID }}>
        {Object.keys(CASES).map((k) => <button key={k} className={`pick${name === k ? " on" : ""}`} style={name === k ? undefined : { background: "var(--surface-2)" }} aria-pressed={name === k} onClick={() => setName(k)}>{k}</button>)}
      </div>
      <svg data-still viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`estimates after ${n} mornings: ${METHODS.map((m) => `${m.name} ${pc(est[m.key][n - 1])}`).join(", ")}; exact ${pc(exact)}`} style={{ display: "block", width: "100%", maxWidth: 430, height: "auto", margin: "12px auto 4px" }}>
        {[0, 0.5, 1].map((v) => <g key={v}><line x1={L} x2={W - 10} y1={Y(v)} y2={Y(v)} stroke="var(--border)" /><text x={L - 6} y={Y(v) + 4.5} textAnchor="end" fontSize={13} fill="var(--muted)">{100 * v}%</text></g>)}
        {[1, 10, 100, 1000].map((v) => <text key={v} x={X(v)} y={B + 18} textAnchor="middle" fontSize={13} fill="var(--muted)">{v}</text>)}
        <text x={W - 10} y={B + 18} textAnchor="end" fontSize={13} fill="var(--muted)">draws</text>
        {METHODS.map((m) => <path key={m.key} d={line(est[m.key])} fill="none" stroke={m.ink} strokeWidth={2.4} strokeLinejoin="round" />)}
        <line x1={L} x2={W - 10} y1={Y(exact)} y2={Y(exact)} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="6 4" />
      </svg>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>Draws: <b>{n}</b>
        <input type="range" min={0} max={Math.log10(MOST)} step={0.01} value={Math.log10(n)} onChange={(e) => setN(Math.max(1, Math.min(MOST, Math.round(10 ** Number(e.target.value)))))} aria-label="number of draws" style={{ display: "block", width: "100%", accentColor: ORCHID, marginTop: 4 }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "10px 0 12px" }}><button className="btn btn-fam" onClick={() => setSeed(seed + 1)}>Other random numbers</button></div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px" }}>
        <div>Exact: <b>{pc(exact)}</b>, the dashed line. A morning fits what you&rsquo;ve seen with a chance of {pc(rate)}.</div>
        {METHODS.map((m) => <div key={m.key}><span style={{ display: "inline-block", width: 11, height: 11, borderRadius: 6, background: m.ink, marginRight: 7 }} />{m.name}: <b>{pc(est[m.key][n - 1])}</b>{m.key === "reject" ? `, from ${kept[n - 1]} of ${n} mornings` : ""}</div>)}
      </div>
    </div>
  );
}
