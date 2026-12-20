"use client";

import { useState } from "react";
import ti from "@/data/inference/tinterval.json";

// A hundred t-intervals at a time, x̄ ± t·s/√n, each built from n scores, against what they claim to
// cover. Four sources of the n scores: the folds of a fresh training set (logistic regression or a
// depth-5 tree; the target is that training set's model refitted on all 2,000 cases and scored on the
// rest of the world), or forests that differ only in their seed (all scored on one shared test set, or
// each on its own; the target is the forests' average true accuracy). Misses are amber; a running tally
// and the ratio of the real error to the standard error the scores report show what each source does.
//
// Data: `python scripts/inference_cases.py tinterval` (the first 1,000 training sets and test sets that
// the page's cells draw, stored as integer sums so every interval is rebuilt exactly).

type Sums = { S: number[]; V: number[] };
type FoldModel = { truth: number[]; "5": Sums; "10": Sums };
type SeedN = { shared: Sums; own: Sums };
const D = ti as unknown as {
  rest: number; nt: number; keep: number; tq: { "5": number; "10": number };
  folds: { lr: FoldModel; tree: FoldModel };
  seeds: { truth: number[]; world: number; m: number; "5": SeedN; "10": SeedN };
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt4 = (v: number) => v.toFixed(4);

const BATCH = 100;
const BATCHES = D.keep / BATCH;
const PW = 600, L = 42, R = 10, H = 300;
const T = 12, BASE = H - 26;
const Y0 = 0.76, Y1 = 0.94;
const YTICKS = [0.76, 0.78, 0.8, 0.82, 0.84, 0.86, 0.88, 0.9, 0.92, 0.94];

type Source = "lr" | "tree" | "shared" | "own";
type NN = 5 | 10;
type Mult = "t" | "z";
const SOURCES: { key: Source; label: string }[] = [
  { key: "lr", label: "folds · logistic regression" },
  { key: "tree", label: "folds · depth-5 tree" },
  { key: "shared", label: "seeds · one shared test set" },
  { key: "own", label: "seeds · a test set each" },
];

function intervals(src: Source, n: NN, mult: Mult) {
  const isFold = src === "lr" || src === "tree";
  const sums = isFold ? D.folds[src as "lr" | "tree"][String(n) as "5" | "10"] : D.seeds[String(n) as "5" | "10"][src as "shared" | "own"];
  const m = isFold ? D.nt / n : D.seeds.m;
  const c = mult === "t" ? D.tq[String(n) as "5" | "10"] : 1.96;
  const seedTarget = D.seeds.truth.slice(0, n).reduce((a, b) => a + b, 0) / (n * D.seeds.world);
  return Array.from({ length: D.keep }, (_, i) => {
    const mean = sums.S[i] / (n * m);
    const se = Math.sqrt(sums.V[i] / (n * (n - 1))) / m / Math.sqrt(n);
    const truth = isFold ? D.folds[src as "lr" | "tree"].truth[i] / D.rest : seedTarget;
    return { mean, se, lo: mean - c * se, hi: mean + c * se, truth, ok: Math.abs(mean - truth) <= c * se };
  });
}

export default function TIntervalLab() {
  const [src, setSrc] = useState<Source>("lr");
  const [n, setN] = useState<NN>(5);
  const [mult, setMult] = useState<Mult>("t");
  const [batch, setBatch] = useState(0);

  const all = intervals(src, n, mult);
  const isFold = src === "lr" || src === "tree";
  const c = mult === "t" ? D.tq[String(n) as "5" | "10"] : 1.96;
  const first = batch * BATCH;
  const shown = all.slice(first, first + BATCH);
  const drawn = (batch + 1) * BATCH;
  let hitsAll = 0, halfAll = 0, err2 = 0, se2 = 0;
  for (let i = 0; i < drawn; i++) {
    const v = all[i];
    if (v.ok) hitsAll++;
    halfAll += c * v.se;
    err2 += (v.mean - v.truth) ** 2;
    se2 += v.se * v.se;
  }
  const hitsBatch = shown.filter((v) => v.ok).length;
  const ratio = Math.sqrt(err2 / se2);

  const py = (v: number) => r1(T + ((Y1 - Math.min(Math.max(v, Y0), Y1)) / (Y1 - Y0)) * (BASE - T));
  const colW = (PW - L - R) / BATCH;
  const cx = (j: number) => r1(L + (j + 0.5) * colW);
  const tick = r1(colW * 0.45);

  const marks: React.ReactNode[] = [];
  shown.forEach((v, j) => {
    const color = v.ok ? "var(--muted)" : AMBER;
    marks.push(<line key={`l${j}`} x1={cx(j)} x2={cx(j)} y1={py(v.hi)} y2={py(v.lo)} stroke={color} strokeWidth={v.ok ? 1.6 : 2.6} opacity={v.ok ? 0.55 : 1} />);
    if (isFold) marks.push(<line key={`t${j}`} x1={r1(cx(j) - tick)} x2={r1(cx(j) + tick)} y1={py(v.truth)} y2={py(v.truth)} stroke="var(--ink)" strokeWidth={1.6} />);
    else marks.push(<circle key={`c${j}`} cx={cx(j)} cy={py(v.mean)} r={1.5} fill={v.ok ? "var(--ink)" : AMBER} opacity={v.ok ? 0.6 : 1} />);
  });
  const target = shown[0].truth;

  // ---- readouts -----------------------------------------------------------------------------------
  const what = isFold ? `${n} folds` : `${n} seeds`;
  const multLabel = mult === "t" ? `t = ${c.toFixed(3)}` : "1.96";
  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: "this hundred: cover", v: `${hitsBatch} of ${BATCH}`, s: "the level is 95%" },
    { k: `all ${drawn.toLocaleString("en-US")} drawn so far`, v: fmt4(hitsAll / drawn), s: "the long-run rate; the promise is 0.95" },
    { k: "average half-width", v: `±${fmt4(halfAll / drawn)}`, s: `${mult === "t" ? c.toFixed(3) : "1.96"} × s/√${n}` },
    { k: "real error ÷ s/√n", v: ratio.toFixed(2), s: "near 1 when the scores are independent" },
  ];
  const notes: string[] = [];
  if (src === "lr" || src === "tree") {
    notes.push(`Each line is the 95% interval from one fresh training set's ${n} fold scores (${src === "lr" ? "logistic regression" : "a depth-5 tree"}). The tick across it is the truth for that training set: the model refitted on all ${D.nt.toLocaleString("en-US")} cases and scored on the ${D.rest.toLocaleString("en-US")} world cases it never saw. Amber intervals miss it.`);
  } else if (src === "shared") {
    notes.push(`Each line is one test set of 500 cases, on which ${n} forests that differ only in their seed were all scored. The line across is the forests' average true accuracy, ${fmt4(target)}. Amber intervals miss it.`);
  } else {
    notes.push(`Each line comes from ${n} forests that differ only in their seed, each scored on a test set of its own. The line across is the forests' average true accuracy, ${fmt4(target)}. Amber intervals miss it.`);
  }
  const off = shown.filter((v) => v.lo < Y0 || v.hi > Y1).length;
  if (off > 0) notes.push(`${off} of these intervals run past the edge of the frame.`);

  // ---- controls -----------------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const action: React.CSSProperties = {
    fontSize: 12.5, padding: "5px 12px", borderRadius: 8, cursor: "pointer", border: `1px solid ${AMBER}`,
    background: "var(--surface)", color: "var(--ink)", fontWeight: 600,
  };
  const pick = (f: () => void) => () => { f(); setBatch(0); };

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the scores come from</span>
        <div role="group" aria-label="where the scores come from" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {SOURCES.map((s) => (
            <button key={s.key} onClick={pick(() => setSrc(s.key))} style={chip(src === s.key)} aria-pressed={src === s.key}>{s.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{isFold ? "folds" : "seeds"} per interval</span>
        <div role="group" aria-label="scores per interval" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {([5, 10] as NN[]).map((k) => (
            <button key={k} onClick={pick(() => setN(k))} style={chip(n === k)} aria-pressed={n === k}>{k}</button>
          ))}
        </div>
        <span style={{ fontSize: 12.5, color: "var(--muted)", marginLeft: 6 }}>multiplier</span>
        <div role="group" aria-label="multiplier" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setMult("t")} style={chip(mult === "t")} aria-pressed={mult === "t"}>t</button>
          <button onClick={() => setMult("z")} style={chip(mult === "z")} aria-pressed={mult === "z"}>1.96</button>
        </div>
      </div>
      <div style={{ ...row, marginBottom: 8 }}>
        <button onClick={() => setBatch((b) => (b + 1 < BATCHES ? b + 1 : 0))} style={action}>
          {batch + 1 < BATCHES ? "Draw 100 more" : "Start again"}
        </button>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>hundred {batch + 1} of {BATCHES}</span>
      </div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          95% intervals from {what}, multiplier {multLabel}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`95% intervals from ${what}; ${tiles.map((t) => `${t.k} ${t.v}`).join("; ")}`}>
          {YTICKS.map((t) => (
            <g key={t}>
              <line x1={L} x2={PW - R} y1={py(t)} y2={py(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={L - 6} y={py(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t.toFixed(2)}</text>
            </g>
          ))}
          {marks}
          {!isFold && <line x1={L} x2={PW - R} y1={py(target)} y2={py(target)} stroke="var(--ink)" strokeWidth={1.4} />}
          <text x={L} y={BASE + 18} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>
            {`${isFold ? "training set" : "test set"} ${(first + 1).toLocaleString("en-US")}`}
          </text>
          <text x={PW - R} y={BASE + 18} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>
            {`${isFold ? "training set" : "test set"} ${(first + BATCH).toLocaleString("en-US")}`}
          </text>
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{notes.join(" ")}</p>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 9em), 1fr))", gap: 8 }}>
        {tiles.map((t) => (
          <div key={t.k} style={tile}>
            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.k}</div>
            <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{t.v}</div>
            <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
