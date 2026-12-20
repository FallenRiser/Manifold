"use client";

import { useState } from "react";
import cq from "@/data/inference/chisq.json";

// The chi-squared distribution against three statistics with k degrees of freedom, each drawn 20,000
// times: sums of k squared standard normals (the definition), and (n − 1)s²/σ² for samples of
// n = k + 1 values of a pure-noise feature of the world and of the world's per-case losses. Ask
// "P(X ≤ x)" and compare the simulated share with the χ² CDF, or ask for the middle 95% and read off
// how often the χ² interval for a variance would cover the truth.
//
// Data: `python scripts/inference_cases.py chisq` (for n = 5, 10, 30, 100, the very samples the page's
// coverage cell draws).

type Src = { cum: number[]; over: number; below: number; above: number; mean: number; var: number };
type ByK = { x0: number; x1: number; lo: number; hi: number; F: number[]; curve: [number, number][]; src: Record<Source, Src> };
type Source = "squares" | "noise" | "losses";
const D = cq as unknown as { ks: number[]; reps: number; by_k: Record<string, ByK> };

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt4 = (v: number) => v.toFixed(4);
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const signed = (v: number, d: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(d)}`;
const num = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));

type Question = "le" | "middle";
const NB = 60;
const PW = 600, L = 16, R = 14, H = 250;
const T = 38, BASE = H - 34;

const SOURCES: { id: Source; label: string }[] = [
  { id: "squares", label: "squared normals" },
  { id: "noise", label: "a noise feature" },
  { id: "losses", label: "the losses" },
];

function niceTicks(a: number, b: number) {
  const span = b - a;
  const step = [0.5, 1, 2, 5, 10, 20, 25, 50].find((s) => span / s <= 7) ?? 50;
  const out: number[] = [];
  for (let t = Math.ceil(a / step) * step; t <= b + 1e-9; t += step) out.push(Math.round(t * 100) / 100);
  return out;
}

export default function ChiSquareLab() {
  const [src, setSrc] = useState<Source>("squares");
  const [k, setK] = useState(4);
  const [q, setQ] = useState<Question>("le");
  const [ix, setIx] = useState(30);

  const B = D.by_k[String(k)];
  const S = B.src[src];
  const reps = D.reps;
  const bw = (B.x1 - B.x0) / NB;
  const xAt = (i: number) => B.x0 + i * bw;
  const px = (x: number) => r1(L + ((Math.min(Math.max(x, B.x0), B.x1) - B.x0) / (B.x1 - B.x0)) * (PW - L - R));

  const bars = Array.from({ length: NB }, (_, i) => ({ a: xAt(i), b: xAt(i + 1), d: (S.cum[i + 1] - S.cum[i]) / reps / bw, i }));
  const peakCurve = Math.max(...B.curve.map(([, d]) => d));
  const YM = Math.max(...bars.map((b) => b.d), Math.min(peakCurve, 1.2 * Math.max(...bars.map((b) => b.d)))) * 1.1;
  const py = (d: number) => r1(T + (1 - Math.min(d, YM) / YM) * (BASE - T));

  const x = xAt(ix);
  const shapes: React.ReactNode[] = [];
  for (const b of bars) {
    if (b.d <= 0) continue;
    const x0 = px(b.a), x1 = px(b.b);
    const on = q === "le" ? b.i < ix : b.b <= B.lo || b.a >= B.hi;
    shapes.push(<rect key={`b${b.i}`} x={x0} y={py(b.d)} width={r1(Math.max(0.6, x1 - x0 - 1))} height={r1(BASE - py(b.d))}
      fill={on ? AMBER : "var(--muted)"} opacity={on ? 0.72 : 0.28} />);
    if (q === "middle") {
      for (const edge of [B.lo, B.hi]) {
        if (b.a < edge && b.b > edge) {
          const s0 = edge === B.lo ? b.a : edge, s1 = edge === B.lo ? edge : b.b;
          shapes.push(<rect key={`p${b.i}${edge}`} x={px(s0)} y={py(b.d)} width={r1(Math.max(0.6, px(s1) - px(s0)))}
            height={r1(BASE - py(b.d))} fill={AMBER} opacity={0.72} />);
        }
      }
    }
  }
  const curve = B.curve.map(([cx, d], j) => `${j ? "L" : "M"}${px(cx)},${py(d)}`).join(" ");

  // ---- labels in the band above the plot (beside their lines, never across them) ------------------
  const labels: React.ReactNode[] = [];
  const label = (key: string, at: number, y: number, text: string, prefer: "start" | "end") => {
    const w = text.length * 6.4, xr = px(at) + 5, xl = px(at) - 5;
    const fits = (a: "start" | "end") => (a === "start" ? xr + w <= PW - R : xl - w >= L);
    const anchor = fits(prefer) ? prefer : prefer === "start" ? "end" : "start";
    labels.push(<text key={key} x={anchor === "start" ? xr : xl} y={y} fontSize={11} textAnchor={anchor} fill="var(--ink)" style={mono}>{text}</text>);
  };
  const vline = (key: string, at: number, dash: string) => (
    <line key={key} x1={px(at)} x2={px(at)} y1={T - 18} y2={BASE} stroke="var(--ink)" strokeWidth={1.4} strokeDasharray={dash} />
  );
  const lines: React.ReactNode[] = [];
  const below = S.below / reps, above = S.above / reps;
  if (q === "le") {
    lines.push(vline("x", x, ""));
    label("lx", x, 13, `x = ${num(x)}`, x > (B.x0 + B.x1) / 2 ? "end" : "start");
  } else {
    lines.push(vline("lo", B.lo, "4 3"), vline("hi", B.hi, "4 3"));
    label("l1", B.lo, 13, `2.5% point ${num(B.lo)}`, "end");
    label("l2", B.lo, 27, `below: ${pct(below)}`, "end");
    label("r1", B.hi, 13, `97.5% point ${num(B.hi)}`, "start");
    label("r2", B.hi, 27, `above: ${pct(above)}`, "start");
  }

  // ---- readouts -----------------------------------------------------------------------------------
  const what = src === "squares" ? (k === 1 ? "Z₁²" : "Z₁² + … + Zₖ²") : "(n − 1)s²/σ²";
  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = q === "le"
    ? [
      { k: `share ≤ ${num(x)}`, v: fmt4(S.cum[ix] / reps), s: `of ${reps.toLocaleString("en-US")} simulated values` },
      { k: `χ²${sub(k)} CDF at ${num(x)}`, v: fmt4(B.F[ix]), s: "what the χ² table promises" },
      { k: "share − CDF", v: signed(S.cum[ix] / reps - B.F[ix], 4), s: "the table's error here" },
    ]
    : [
      { k: `below ${num(B.lo)}`, v: fmt4(below), s: "the χ² table says 0.0250" },
      { k: `above ${num(B.hi)}`, v: fmt4(above), s: "the χ² table says 0.0250" },
      { k: src === "squares" ? "inside" : "the interval for σ² covers", v: fmt4(1 - below - above), s: "the promise is 0.9500" },
    ];

  const notes: string[] = [];
  notes.push(`These ${reps.toLocaleString("en-US")} values average ${S.mean.toFixed(2)} (χ² says ${k}) with variance ${num(S.var)} (χ² says ${2 * k}).`);
  const left = S.cum[0] / reps, right = S.over / reps;
  if (B.x0 > 0 && left >= 0.0005) notes.push(`${pct(left)} lie left of the frame and ${pct(right)} right of it.`);
  else if (right >= 0.0005) notes.push(`${pct(right)} lie beyond the right edge.`);

  // ---- controls -----------------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const sliderRow: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "var(--muted)", margin: "2px 0 6px" };
  const ticks = niceTicks(B.x0, B.x1);

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the statistic</span>
        <div role="group" aria-label="statistic" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {SOURCES.map((s) => (
            <button key={s.id} onClick={() => setSrc(s.id)} style={chip(src === s.id)} aria-pressed={src === s.id}>{s.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>degrees of freedom k</span>
        <div role="group" aria-label="degrees of freedom" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ks.map((kk) => (
            <button key={kk} onClick={() => { setK(kk); setIx(Math.min(NB, Math.max(0, ix))); }} style={chip(k === kk)} aria-pressed={k === kk}>{kk}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the question</span>
        <div role="group" aria-label="question" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setQ("le")} style={chip(q === "le")} aria-pressed={q === "le"}>P(X ≤ x)</button>
          <button onClick={() => setQ("middle")} style={chip(q === "middle")} aria-pressed={q === "middle"}>the middle 95%</button>
        </div>
      </div>
      {q === "le" && (
        <label style={sliderRow}>
          <span style={{ minWidth: 14, ...mono, color: "var(--ink)" }}>x</span>
          <input type="range" min={0} max={NB} step={1} value={ix} aria-label="x"
            onChange={(e) => setIx(Number(e.target.value))} style={{ flex: 1, minWidth: 0, accentColor: AMBER }} />
          <span style={{ ...mono, color: "var(--ink)", minWidth: "4.2em", textAlign: "right" }}>{num(x)}</span>
        </label>
      )}

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          {src === "squares"
            ? `${what}: ${reps.toLocaleString("en-US")} sums of ${k} squared standard normal${k === 1 ? "" : "s"}`
            : `${what} for ${reps.toLocaleString("en-US")} samples of n = ${k + 1} ${src === "noise" ? "values of the noise feature" : "losses"}`}
          , under the χ² curve with {k} degree{k === 1 ? "" : "s"} of freedom
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`${what} with k = ${k} against the chi-squared density; ${tiles.map((t) => `${t.k} ${t.v}`).join("; ")}`}>
          {shapes}
          <path d={curve} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
          {lines}
          {labels}
          <line x1={L} x2={PW - R} y1={BASE} y2={BASE} stroke="var(--border-strong)" strokeWidth={1} />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={px(t)} x2={px(t)} y1={BASE} y2={BASE + 4} stroke="var(--border-strong)" strokeWidth={1} />
              <text x={px(t)} y={BASE + 17} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>{t}</text>
            </g>
          ))}
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{notes.join(" ")}</p>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 9em), 1fr))", gap: 8 }}>
        {tiles.map((t) => (
          <div key={t.k} style={tile}>
            <div style={{ fontSize: 11.5, color: "var(--muted)", ...mono }}>{t.k}</div>
            <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{t.v}</div>
            <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function sub(k: number) {
  const d = "₀₁₂₃₄₅₆₇₈₉";
  return String(k).split("").map((c) => d[Number(c)]).join("");
}
