"use client";

import { useState } from "react";
import cv from "@/data/inference/coverage.json";

// A hundred z-intervals at a time, p̂ ± z·√(p̂(1 − p̂)/n), one per fresh test set of n cases from the
// world, against the true accuracy. Misses are highlighted, and a running tally over every batch drawn
// so far shows the recipe's long-run rate settling on its level. "The next score" asks a different
// question of the same intervals: does the following test set's score land inside?
//
// Data: `python scripts/inference_cases.py coverage` (the first 2,000 test sets the page's coverage
// cell draws at each n, stored as counts of right answers).

const D = cv as unknown as { ns: number[]; levels: number[]; truth: number; keep: number; k: Record<string, number[]> };

// NormalDist().inv_cdf(1 - (1 - level)/2), as the cell computes them
const Z: Record<string, number> = { "0.8": 1.2815515655446004, "0.9": 1.6448536269514722, "0.95": 1.959963984540054, "0.99": 2.5758293035489004 };

const MINT = "var(--c-inference)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt4 = (v: number) => v.toFixed(4);

const BATCH = 100;
const BATCHES = D.keep / BATCH;
const PW = 600, L = 38, R = 10, H = 300;
const T = 12, BASE = H - 26;
const Y0 = 0.45, Y1 = 1.05;
const YTICKS = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0];

type Mode = "truth" | "next";

export default function CoverageLab() {
  const [n, setN] = useState(500);
  const [level, setLevel] = useState(0.95);
  const [mode, setMode] = useState<Mode>("truth");
  const [batch, setBatch] = useState(0);

  const ks = D.k[String(n)];
  const z = Z[String(level)];
  const p = D.truth;
  const interval = (i: number) => {
    const ph = ks[i] / n;
    const se = Math.sqrt(ph * (1 - ph) / n);
    return { ph, lo: ph - z * se, hi: ph + z * se, se };
  };
  const hit = (i: number) => {
    const { ph, se } = interval(i);
    if (mode === "truth") return Math.abs(ph - p) <= z * se;
    const nxt = ks[(i + 1) % D.keep] / n;
    return Math.abs(nxt - ph) <= z * se;
  };

  const first = batch * BATCH;
  const shown = Array.from({ length: BATCH }, (_, j) => first + j);
  const drawn = (batch + 1) * BATCH;
  let hitsAll = 0, widthAll = 0, past1 = 0;
  for (let i = 0; i < drawn; i++) {
    if (hit(i)) hitsAll++;
    widthAll += z * interval(i).se;
  }
  for (const i of shown) if (interval(i).hi > 1) past1++;
  const hitsBatch = shown.filter(hit).length;

  const py = (v: number) => r1(T + ((Y1 - Math.min(Math.max(v, Y0), Y1)) / (Y1 - Y0)) * (BASE - T));
  const colW = (PW - L - R) / BATCH;
  const cx = (j: number) => r1(L + (j + 0.5) * colW);

  const marks: React.ReactNode[] = [];
  shown.forEach((i, j) => {
    const { ph, lo, hi } = interval(i);
    const ok = hit(i);
    const color = ok ? "var(--muted)" : MINT;
    marks.push(<line key={`l${j}`} x1={cx(j)} x2={cx(j)} y1={py(hi)} y2={py(lo)} stroke={color} strokeWidth={ok ? 1.6 : 2.6} opacity={ok ? 0.55 : 1} />);
    if (mode === "truth") marks.push(<circle key={`c${j}`} cx={cx(j)} cy={py(ph)} r={1.5} fill={ok ? "var(--ink)" : MINT} opacity={ok ? 0.6 : 1} />);
    else marks.push(<circle key={`n${j}`} cx={cx(j)} cy={py(ks[(i + 1) % D.keep] / n)} r={2} fill={ok ? "var(--ink)" : MINT} />);
  });

  // ---- readouts -----------------------------------------------------------------------------------
  const pctLevel = `${Math.round(level * 100)}%`;
  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    {
      k: mode === "truth" ? "this hundred: cover the truth" : "this hundred: next score inside",
      v: `${hitsBatch} of ${BATCH}`, s: mode === "truth" ? `the level is ${pctLevel}` : "a different question",
    },
    {
      k: `all ${drawn.toLocaleString("en-US")} drawn so far`, v: fmt4(hitsAll / drawn),
      s: mode === "truth" ? `the long-run rate; the promise is ${(level).toFixed(2)}` : "the share of next scores inside",
    },
    { k: "average half-width", v: `±${fmt4(widthAll / drawn)}`, s: `about ${(widthAll / drawn * Math.sqrt(n)).toFixed(2)}/√n` },
  ];
  const notes: string[] = [];
  notes.push(mode === "truth"
    ? `Each line is one test set's ${pctLevel} interval and the dot its score. The horizontal line is the true accuracy, ${p.toFixed(5)}; mint green intervals miss it.`
    : `Each line is one test set's ${pctLevel} interval; the dot is the NEXT test set's score. Mint green dots land outside. The faint line is the true accuracy.`);
  if (past1 > 0) notes.push(`${past1} of these intervals reach above 1.0, which no accuracy can.`);

  // ---- controls -----------------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? MINT : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const action: React.CSSProperties = {
    fontSize: 12.5, padding: "5px 12px", borderRadius: 8, cursor: "pointer", border: `1px solid ${MINT}`,
    background: "var(--surface)", color: "var(--ink)", fontWeight: 600,
  };

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>cases per test set</span>
        <div role="group" aria-label="cases per test set" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => setN(nn)} style={chip(n === nn)} aria-pressed={n === nn}>{nn.toLocaleString("en-US")}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>level</span>
        <div role="group" aria-label="level" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.levels.map((lv) => (
            <button key={lv} onClick={() => setLevel(lv)} style={chip(level === lv)} aria-pressed={level === lv}>{Math.round(lv * 100)}%</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>does the interval hold</span>
        <div role="group" aria-label="what the interval should hold" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setMode("truth")} style={chip(mode === "truth")} aria-pressed={mode === "truth"}>the true accuracy</button>
          <button onClick={() => setMode("next")} style={chip(mode === "next")} aria-pressed={mode === "next"}>the next test set&rsquo;s score</button>
        </div>
      </div>
      <div style={{ ...row, marginBottom: 8 }}>
        <button onClick={() => setBatch((b) => (b + 1 < BATCHES ? b + 1 : 0))} style={action}>
          {batch + 1 < BATCHES ? "Draw 100 more test sets" : "Start again"}
        </button>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>hundred {batch + 1} of {BATCHES}</span>
      </div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          {pctLevel} intervals from 100 test sets of {n.toLocaleString("en-US")} cases
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`${pctLevel} intervals from 100 test sets of ${n} cases; ${tiles.map((t) => `${t.k} ${t.v}`).join("; ")}`}>
          {YTICKS.map((t) => (
            <g key={t}>
              <line x1={L} x2={PW - R} y1={py(t)} y2={py(t)} stroke="var(--border)" strokeWidth={1} strokeDasharray={t === 1 ? "3 3" : undefined} />
              <text x={L - 6} y={py(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t.toFixed(1)}</text>
            </g>
          ))}
          {marks}
          <line x1={L} x2={PW - R} y1={py(p)} y2={py(p)} stroke="var(--ink)" strokeWidth={mode === "truth" ? 1.4 : 1}
            opacity={mode === "truth" ? 1 : 0.4} />
          <text x={L} y={BASE + 18} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>{`test set ${(first + 1).toLocaleString("en-US")}`}</text>
          <text x={PW - R} y={BASE + 18} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{`test set ${(first + BATCH).toLocaleString("en-US")}`}</text>
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{notes.join(" ")}</p>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 10em), 1fr))", gap: 8 }}>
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
