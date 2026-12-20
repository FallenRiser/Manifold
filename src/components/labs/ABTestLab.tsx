"use client";

import { useEffect, useMemo, useState } from "react";
import zd from "@/data/inference/ztests.json";

// A/B experiments on the world. Each experiment sends n fresh cases to each arm; a case is right with its
// model's rate in the world (drawing a case with replacement from the world is exactly that Bernoulli draw).
// The pooled two-proportion z is worked out at 100 checkpoints, and a looking rule (once at the end, 10 or
// 100 equally spaced looks) stops at the first |z| >= 1.96. The same experiments are also judged once, at
// the end, so the cost of looking is read off one set of experiments.
//
// Experiment i is drawn from mulberry32 seeded by (i, n, arms, batch), so a Python port reproduces every
// path. Data: `python scripts/inference_cases.py ztests` (the two rates, and each setting's long-run
// rejection rate over 20,000 experiments, which the tally converges to).

const D = zd as unknown as { pA: number; pB: number; ns: number[]; looks: number[]; reps: number; rate: Record<string, number> };

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const CHECKS = 100;
const CUT = 1.96;
const MAX = 2000;
const SHOW = 40;

type Arms = "aa" | "ab";
type Exp = { z: Float64Array; kA: number; kB: number };

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const seedFor = (i: number, n: number, arms: Arms, batch: number) =>
  (Math.imul(i + 1 + batch * 100003, 0x9e3779b1) ^ (n * 31 + (arms === "ab" ? 17 : 0))) | 0;

function experiment(i: number, n: number, arms: Arms, batch: number): Exp {
  const rand = mulberry32(seedFor(i, n, arms, batch));
  const qB = arms === "ab" ? D.pB : D.pA;
  const block = n / CHECKS;
  const z = new Float64Array(CHECKS);
  let kA = 0, kB = 0;
  for (let c = 0; c < CHECKS; c++) {
    for (let j = 0; j < block; j++) {
      if (rand() < D.pA) kA++;
      if (rand() < qB) kB++;
    }
    const m = (c + 1) * block;
    const pool = (kA + kB) / (2 * m);
    const se = Math.sqrt(pool * (1 - pool) * 2 / m);
    z[c] = se > 0 ? (kB - kA) / m / se : 0;
  }
  return { z, kA, kB };
}

// the checkpoint at which the looking rule stops, or -1 if it never rejects
function stopAt(z: Float64Array, looks: number) {
  const every = CHECKS / looks;
  for (let c = every - 1; c < CHECKS; c += every) if (Math.abs(z[c]) >= CUT) return c;
  return -1;
}

// two-sided p-value from z (Abramowitz-Stegun 7.1.26 on erfc, plenty for a readout to 3 places)
function pTwo(z: number) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return Math.min(1, y * Math.exp(-x * x));
}

const PW = 600, L = 40, R = 40, T = 12, B = 214;
const ZMAX = 4;

export default function ABTestLab() {
  const [arms, setArms] = useState<Arms>("aa");
  const [n, setN] = useState(2000);
  const [looks, setLooks] = useState(10);
  const [batch, setBatch] = useState(0);
  const [exps, setExps] = useState<Exp[]>([]);

  const run = (count: number, from: Exp[] = exps, nn = n, aa = arms, bb = batch) => {
    const out = from.slice();
    const stop = Math.min(MAX, out.length + count);
    for (let i = out.length; i < stop; i++) out.push(experiment(i, nn, aa, bb));
    setExps(out);
  };
  useEffect(() => { run(20, [], 2000, "aa", 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (nn: number, aa: Arms) => {
    const b = batch + 1;
    setBatch(b); setN(nn); setArms(aa);
    run(20, [], nn, aa, b);
  };

  const stops = useMemo(() => exps.map((e) => stopAt(e.z, looks)), [exps, looks]);
  const rejected = stops.filter((s) => s >= 0).length;
  const atEnd = exps.filter((e) => Math.abs(e.z[CHECKS - 1]) >= CUT).length;
  const total = exps.length;
  const pct = (k: number) => (total ? `${((k / total) * 100).toFixed(1)}%` : "–");
  const longRun = D.rate[`${arms}|${n}|${looks}`];
  const longOne = D.rate[`${arms}|${n}|1`];
  const lookLabel = looks === 1 ? "looking once" : `looking ${looks} times`;

  // ---- the paths ---------------------------------------------------------------------------------
  const cx = (c: number) => r1(L + ((c + 1) / CHECKS) * (PW - L - R));
  const zy = (z: number) => r1(T + ((ZMAX - Math.max(-ZMAX, Math.min(ZMAX, z))) / (2 * ZMAX)) * (B - T));
  const first = Math.max(0, total - SHOW);
  const paths = exps.slice(first).map((e, j) => {
    const i = first + j;
    const s = stops[i];
    const end = s >= 0 ? s : CHECKS - 1;
    const d = Array.from({ length: end + 1 }, (_, c) => `${c ? "L" : "M"}${cx(c)} ${zy(e.z[c])}`).join(" ");
    const latest = i === total - 1;
    return (
      <g key={i}>
        <path d={d} fill="none" stroke="var(--ink)" strokeWidth={latest ? 1.6 : 0.8} opacity={latest ? 0.95 : 0.22} strokeLinejoin="round" />
        {s >= 0 && <circle cx={cx(s)} cy={zy(e.z[s])} r={latest ? 4 : 2.6} fill={AMBER} />}
      </g>
    );
  });
  const lookTicks = looks <= 10 ? Array.from({ length: looks }, (_, j) => (j + 1) * (CHECKS / looks) - 1) : [];

  // ---- the latest experiment ---------------------------------------------------------------------
  const last = total ? exps[total - 1] : null;
  const lastStop = total ? stops[total - 1] : -1;
  const per = n / CHECKS;
  const latestNote = last
    ? `Latest experiment: after ${n.toLocaleString("en-US")} cases per arm, the model ${(last.kA / n).toFixed(4)}, ${arms === "ab" ? "the challenger" : "the model again"} ${(last.kB / n).toFixed(4)}, z = ${last.z[CHECKS - 1].toFixed(2)}, p = ${pTwo(last.z[CHECKS - 1]).toFixed(3)} at the end.` +
      (lastStop >= 0 && looks > 1 ? ` The looking rule stopped it at ${((lastStop + 1) * per).toLocaleString("en-US")} cases per arm, with z = ${last.z[lastStop].toFixed(2)}.` : "")
    : "Running…";

  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: "experiments", v: total.toLocaleString("en-US"), s: arms === "aa" ? "no real difference" : "a real gap of 1.36 points" },
    { k: `rejected, ${lookLabel}`, v: `${rejected.toLocaleString("en-US")} · ${pct(rejected)}`, s: arms === "aa" ? "every one a false alarm" : "detections of the gap" },
    { k: "the same experiments, one look", v: `${atEnd.toLocaleString("en-US")} · ${pct(atEnd)}`, s: "judged only at the end" },
    { k: `long run, ${D.reps.toLocaleString("en-US")} experiments`, v: `${(longRun * 100).toFixed(1)}%`, s: `one look: ${(longOne * 100).toFixed(1)}%` },
  ];

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const action: React.CSSProperties = { ...chip(false), color: "var(--ink)", border: "1px solid var(--border-strong)" };
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const lab: React.CSSProperties = { fontSize: 12.5, color: "var(--muted)" };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };

  return (
    <div data-batch={batch} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>arms</span>
        <div role="group" aria-label="arms" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => restart(n, "aa")} style={chip(arms === "aa")} aria-pressed={arms === "aa"}>A/A: the model in both</button>
          <button onClick={() => restart(n, "ab")} style={chip(arms === "ab")} aria-pressed={arms === "ab"}>A/B: model vs challenger</button>
        </div>
      </div>
      <div style={row}>
        <span style={lab}>cases per arm</span>
        <div role="group" aria-label="cases per arm" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => restart(nn, arms)} style={chip(n === nn)} aria-pressed={n === nn}>{nn.toLocaleString("en-US")}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>looks</span>
        <div role="group" aria-label="looks" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.looks.map((l) => (
            <button key={l} onClick={() => setLooks(l)} style={chip(looks === l)} aria-pressed={looks === l}>
              {l === 1 ? "once, at the end" : `${l} looks`}
            </button>
          ))}
        </div>
      </div>
      <div style={{ ...row, marginBottom: 8 }}>
        <span style={lab}>run</span>
        {[1, 20, 100].map((c) => (
          <button key={c} onClick={() => run(c)} style={action} disabled={total >= MAX}>
            {c === 1 ? "1 experiment" : `${c} experiments`}
          </button>
        ))}
        <button onClick={() => restart(n, arms)} style={action}>start over</button>
      </div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          z as the cases come in, for the last {Math.min(SHOW, total)} experiments; amber marks where the rule rejected
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${B + 22}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`z paths; rejected ${rejected} of ${total} ${lookLabel}`}>
          <rect x={L} width={PW - L - R} y={zy(CUT)} height={r1(zy(-CUT) - zy(CUT))} fill={AMBER} opacity={0.07} />
          {[-4, -2, 0, 2, 4].map((t) => (
            <g key={t}>
              <line x1={L} x2={PW - R} y1={zy(t)} y2={zy(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={L - 6} y={zy(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t}</text>
            </g>
          ))}
          {[CUT, -CUT].map((t) => (
            <g key={t}>
              <line x1={L} x2={PW - R} y1={zy(t)} y2={zy(t)} stroke={AMBER} strokeWidth={1.2} strokeDasharray="5 3" />
              <text x={PW - R + 4} y={zy(t) + 3.5} fontSize={10.5} textAnchor="start" fill="var(--ink)" style={mono}>{t > 0 ? "+1.96" : "−1.96"}</text>
            </g>
          ))}
          {lookTicks.map((c) => (
            <line key={c} x1={cx(c)} x2={cx(c)} y1={B} y2={B + 5} stroke="var(--ink)" strokeWidth={1} opacity={0.6} />
          ))}
          {paths}
          <text x={L} y={B + 17} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>0</text>
          <text x={r1((L + PW - R) / 2)} y={B + 17} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>
            {looks === 100 ? "a look after every 1% of the cases" : `${(n / 2).toLocaleString("en-US")} cases per arm`}
          </text>
          <text x={PW - R} y={B + 17} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{n.toLocaleString("en-US")}</text>
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{latestNote}</p>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 9.5em), 1fr))", gap: 8 }}>
        {tiles.map((t) => (
          <div key={t.k} style={tile}>
            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.k}</div>
            <div style={{ ...mono, fontSize: 16, color: "var(--ink)" }}>{t.v}</div>
            <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
