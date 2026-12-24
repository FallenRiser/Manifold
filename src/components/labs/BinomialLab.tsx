"use client";

import { useState } from "react";

// The number of successes in n tries. Drag the tries up and the tallest bar shrinks: near the mean gets surer,
// exactly the mean gets rarer.

const C = "var(--mark-fundamentals)";
const ASK = ["exactly", "at most", "at least"] as const;
const W = 420, H = 192, L = 13, R = 13, BASE = 160, TOP = 18;
const r1 = (x: number) => Math.round(x * 10) / 10;

export function BinomialLab() {
  const [n, setN] = useState(10);
  const [p, setP] = useState(0.5);
  const [k, setK] = useState(5);
  const [ask, setAsk] = useState<(typeof ASK)[number]>("exactly");

  // each bar from the one before it, starting at the mean so nothing underflows
  const mid = Math.floor((n + 1) * p);
  const raw = Array<number>(n + 1).fill(0);
  const m = Math.min(mid, n);
  raw[m] = 1;
  for (let i = m; i < n; i++) raw[i + 1] = (raw[i] * (n - i) * p) / ((i + 1) * (1 - p));
  for (let i = m; i > 0; i--) raw[i - 1] = (raw[i] * i * (1 - p)) / ((n - i + 1) * p);
  const all = raw.reduce((a, b) => a + b, 0), bar = raw.map((x) => x / all);

  const at = Math.min(k, n);
  const on = (i: number) => (ask === "exactly" ? i === at : ask === "at most" ? i <= at : i >= at);
  const chance = bar.reduce((s, b, i) => (on(i) ? s + b : s), 0);
  const top = Math.max(...bar), slot = (W - L - R) / (n + 1), sd = Math.sqrt(n * p * (1 - p));
  const x = (i: number) => L + (i + 0.5) * slot, every = n <= 20 ? 1 : n <= 50 ? 5 : 10;
  /** new tries or chance: stay on the mean if that's where the reader was */
  const move = (n2: number, p2: number) => { setN(n2); setP(p2); setK(Math.round(n2 * p2)); };

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", marginBottom: 14 }}>
        <Slide label={<>tries: <b>{n}</b></>} min={2} max={100} step={1} value={n} set={(v) => move(v, p)} />
        <Slide label={<>chance each time: <b>{p.toFixed(2)}</b></>} min={0.05} max={0.95} step={0.05} value={p} set={(v) => move(n, Math.round(v * 100) / 100)} />
      </div>
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {ASK.map((a) => <button key={a} className={`pick${ask === a ? " on" : ""}`} style={ask === a ? undefined : { background: "var(--surface-2)" }} aria-pressed={ask === a} onClick={() => setAsk(a)}>{a}</button>)}
      </div>
      <Slide label={<>how many successes: <b>{at}</b></>} min={0} max={n} step={1} value={at} set={setK} />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 500, height: "auto", display: "block", margin: "14px auto 0" }} role="img" aria-label={`Binomial bars for ${n} tries with chance ${p.toFixed(2)}`}>
        {bar.map((b, i) => (
          <rect key={i} x={r1(x(i) - slot * 0.42)} width={r1(slot * 0.84)} y={r1(BASE - (b / top) * (BASE - TOP))} height={r1((b / top) * (BASE - TOP))} rx={Math.min(3, slot * 0.2)} fill={on(i) ? C : "var(--border-strong)"} />
        ))}
        <line x1={L} x2={W - R} y1={BASE} y2={BASE} stroke="var(--muted)" />
        {bar.map((_, i) => (i % every === 0 ? <text key={i} x={r1(x(i))} y={BASE + 18} textAnchor="middle" fontSize={15} fill="var(--muted)">{i}</text> : null))}
      </svg>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        <span>P({ask} {at}) = <b>{chance > 0.99995 ? "1.0000" : chance.toFixed(4)}</b></span>
        <span>mean <b>{(n * p).toFixed(1)}</b></span>
        <span>standard deviation <b>{sd.toFixed(2)}</b></span>
        <span>tallest bar <b>{(100 * top).toFixed(1)}%</b></span>
      </div>
    </div>
  );
}

function Slide({ label, min, max, step, value, set }: { label: React.ReactNode; min: number; max: number; step: number; value: number; set: (v: number) => void }) {
  return (
    <label style={{ display: "block", flex: "1 1 200px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
}
