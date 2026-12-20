"use client";

import { useState } from "react";
import td from "@/data/inference/studentt.json";

// Student's t against the statistic T = (x̄ − μ)/(s/√n) for samples of n = k + 1 values, 20,000 samples
// each, from three sources with a known true mean: a pure-noise feature of the world (normal data),
// accuracies on fresh test sets of 100 cases, and single cases' losses. Ask "P(|T| > c)" and compare the
// simulated share with t and with the normal, or ask for the 95% interval and read off how often the z
// and t intervals cover the truth, and on which side the t interval misses.
//
// Data: `python scripts/inference_cases.py studentt` (for scores at n = 3, 5, 10, 30 and losses at
// n = 3, 5, 10, 30, 100, the very samples the page's coverage cell draws).

type Source = "noise" | "scores" | "losses";
type Src = { cum: number[]; zcov: number; tcov: number; low: number; high: number; zero: number };
type ByK = { tc: number; F: number[]; curve: number[]; src: Record<Source, Src> };
const D = td as unknown as {
  ks: number[]; reps: number; edges: number[];
  normal: { F: number[]; curve: number[] };
  by_k: Record<string, ByK>;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt4 = (v: number) => v.toFixed(4);
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const minus = (s: string) => s.replace(/^-/, "−");
const fx = (v: number, d: number) => minus(v.toFixed(d));

type Question = "tails" | "interval";
const X0 = -6, X1 = 6;
const NE = D.edges.length;                 // 61 edges, 0.2 apart
const MID = (NE - 1) / 2;                  // the edge at 0
const PW = 600, L = 16, R = 14, H = 250;
const T = 38, BASE = H - 34;
const TICKS = [-6, -4, -2, 0, 2, 4, 6];

const SOURCES: { id: Source; label: string }[] = [
  { id: "noise", label: "a noise feature" },
  { id: "scores", label: "test-set scores" },
  { id: "losses", label: "the losses" },
];

export default function StudentTLab() {
  const [src, setSrc] = useState<Source>("scores");
  const [k, setK] = useState(4);
  const [q, setQ] = useState<Question>("interval");
  const [ic, setIc] = useState(10);        // c = 0.2 × ic

  const B = D.by_k[String(k)];
  const S = B.src[src];
  const reps = D.reps;
  const bw = (X1 - X0) / (NE - 1);
  const px = (x: number) => r1(L + ((Math.min(Math.max(x, X0), X1) - X0) / (X1 - X0)) * (PW - L - R));
  const grid = B.curve.map((_, j) => X0 + (j * (X1 - X0)) / (B.curve.length - 1));

  const bars = Array.from({ length: NE - 1 }, (_, i) => ({
    a: D.edges[i], b: D.edges[i + 1], d: (S.cum[i + 1] - S.cum[i]) / reps / bw, i,
  }));
  const YM = Math.max(...bars.map((b) => b.d), 0.3989) * 1.1;
  const py = (d: number) => r1(T + (1 - Math.min(d, YM) / YM) * (BASE - T));

  const c = Math.round(ic * 2) / 10;
  const tc = B.tc;
  const inFrame = tc <= X1;
  const cut = q === "tails" ? c : tc;
  const shapes: React.ReactNode[] = [];
  for (const b of bars) {
    if (b.d <= 0) continue;
    const x0 = px(b.a), x1 = px(b.b);
    const on = b.b <= -cut + 1e-9 || b.a >= cut - 1e-9;
    shapes.push(<rect key={`b${b.i}`} x={x0} y={py(b.d)} width={r1(Math.max(0.6, x1 - x0 - 1))} height={r1(BASE - py(b.d))}
      fill={on ? AMBER : "var(--muted)"} opacity={on ? 0.72 : 0.28} />);
    if (q === "interval" && inFrame) {
      for (const edge of [-tc, tc]) {
        if (b.a < edge && b.b > edge) {
          const s0 = edge < 0 ? b.a : edge, s1 = edge < 0 ? edge : b.b;
          shapes.push(<rect key={`p${b.i}${edge}`} x={px(s0)} y={py(b.d)} width={r1(Math.max(0.6, px(s1) - px(s0)))}
            height={r1(BASE - py(b.d))} fill={AMBER} opacity={0.72} />);
        }
      }
    }
  }
  const path = (ys: number[]) => ys.map((d, j) => `${j ? "L" : "M"}${px(grid[j])},${py(d)}`).join(" ");

  // ---- guide lines, and labels beside them (outside the pair, never across one) --------------------
  const lines: React.ReactNode[] = [];
  const labels: React.ReactNode[] = [];
  const vline = (key: string, at: number, dash: string, stroke = "var(--ink)", w = 1.4, top = T - 18) => (
    <line key={key} x1={px(at)} x2={px(at)} y1={top} y2={BASE} stroke={stroke} strokeWidth={w} strokeDasharray={dash} />
  );
  const label = (key: string, at: number, y: number, text: string, side: "left" | "right") => {
    const w = text.length * 6.4;
    const xr = px(at) + 5, xl = px(at) - 5;
    // outward from the line when there is room, otherwise just inside it
    const fits = side === "left" ? xl - w >= L : xr + w <= PW - R;
    const anchor = side === "left" ? (fits ? "end" : "start") : fits ? "start" : "end";
    const xx = side === "left" ? (fits ? xl : xr) : fits ? xr : xl;
    labels.push(<text key={key} x={xx} y={y} fontSize={11} textAnchor={anchor} fill="var(--ink)" style={mono}>{text}</text>);
  };

  const left = S.cum[0] / reps, right = 1 - S.cum[NE - 1] / reps;
  if (q === "tails") {
    const iL = MID - ic, iR = MID + ic;
    const pL = S.cum[iL] / reps, pR = 1 - S.cum[iR] / reps;
    lines.push(vline("cl", -c, ""), ...(c > 0 ? [vline("cr", c, "")] : []));
    label("l1", -c, 13, fx(-c, 1), "left");
    label("l2", -c, 27, `below: ${pct(pL)}`, "left");
    label("r1", c, 13, `+${c.toFixed(1)}`, "right");
    label("r2", c, 27, `above: ${pct(pR)}`, "right");
  } else {
    lines.push(vline("zl", -1.96, "2 3", "var(--muted)", 1.2, T + 2), vline("zr", 1.96, "2 3", "var(--muted)", 1.2, T + 2));
    if (inFrame) {
      lines.push(vline("tl", -tc, "4 3"), vline("tr", tc, "4 3"));
      label("l1", -tc, 13, fx(-tc, 3), "left");
      label("l2", -tc, 27, `too low: ${pct(S.low / reps)}`, "left");
      label("r1", tc, 13, `+${tc.toFixed(3)}`, "right");
      label("r2", tc, 27, `too high: ${pct(S.high / reps)}`, "right");
    } else {
      labels.push(
        <text key="l1" x={L} y={13} fontSize={11} textAnchor="start" fill="var(--ink)" style={mono}>{`← t cutoff ${fx(-tc, 3)}`}</text>,
        <text key="l2" x={L} y={27} fontSize={11} textAnchor="start" fill="var(--ink)" style={mono}>{`too low: ${pct(S.low / reps)}`}</text>,
        <text key="r1" x={PW - R} y={13} fontSize={11} textAnchor="end" fill="var(--ink)" style={mono}>{`+${tc.toFixed(3)} →`}</text>,
        <text key="r2" x={PW - R} y={27} fontSize={11} textAnchor="end" fill="var(--ink)" style={mono}>{`too high: ${pct(S.high / reps)}`}</text>,
      );
    }
  }

  // ---- readouts -----------------------------------------------------------------------------------
  type Tile = { k: string; v: string; s: string };
  const tailT = 2 * (1 - B.F[MID + ic]), tailZ = 2 * (1 - D.normal.F[MID + ic]);
  const simTail = S.cum[MID - ic] / reps + 1 - S.cum[MID + ic] / reps;
  const tiles: Tile[] = q === "tails"
    ? [
      { k: `share |T| > ${c.toFixed(1)}`, v: fmt4(simTail), s: `of ${reps.toLocaleString("en-US")} samples` },
      { k: `t${sub(k)} says`, v: fmt4(tailT), s: "Student's t" },
      { k: "the normal says", v: fmt4(tailZ), s: "what dividing by σ would give" },
    ]
    : [
      { k: "x̄ ± 1.96·s/√n covers", v: fmt4(S.zcov / reps), s: "the z interval promises 0.9500" },
      { k: `x̄ ± ${tc.toFixed(3)}·s/√n covers`, v: fmt4(S.tcov / reps), s: "the t interval promises 0.9500" },
      { k: "t misses: low / high", v: `${fmt4(S.low / reps)} / ${fmt4(S.high / reps)}`, s: "0.0250 each, if all is well" },
    ];

  const notes: string[] = [];
  if (left + right >= 0.0005) notes.push(`${pct(left)} of the samples lie left of the frame and ${pct(right)} right of it.`);
  if (S.zero > 0) notes.push(`${pct(S.zero / reps)} had every value equal, so s = 0 and the interval has no width at all.`);
  if (q === "interval") notes.push("A sample beyond the left cutoff has an interval wholly below the truth: too low.");

  // ---- controls -----------------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const sliderRow: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "var(--muted)", margin: "2px 0 6px" };
  const what = src === "noise" ? "values of the noise feature" : src === "scores" ? "test-set scores (100 cases each)" : "single losses";

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the values</span>
        <div role="group" aria-label="values" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {SOURCES.map((s) => (
            <button key={s.id} onClick={() => setSrc(s.id)} style={chip(src === s.id)} aria-pressed={src === s.id}>{s.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>degrees of freedom k = n − 1</span>
        <div role="group" aria-label="degrees of freedom" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ks.map((kk) => (
            <button key={kk} onClick={() => setK(kk)} style={chip(k === kk)} aria-pressed={k === kk}>{kk}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the question</span>
        <div role="group" aria-label="question" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setQ("tails")} style={chip(q === "tails")} aria-pressed={q === "tails"}>P(|T| &gt; c)</button>
          <button onClick={() => setQ("interval")} style={chip(q === "interval")} aria-pressed={q === "interval"}>the 95% interval</button>
        </div>
      </div>
      {q === "tails" && (
        <label style={sliderRow}>
          <span style={{ minWidth: 14, ...mono, color: "var(--ink)" }}>c</span>
          <input type="range" min={0} max={MID} step={1} value={ic} aria-label="c"
            onChange={(e) => setIc(Number(e.target.value))} style={{ flex: 1, minWidth: 0, accentColor: AMBER }} />
          <span style={{ ...mono, color: "var(--ink)", minWidth: "3em", textAlign: "right" }}>{c.toFixed(1)}</span>
        </label>
      )}

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          T = (x̄ − μ)/(s/√n) for {reps.toLocaleString("en-US")} samples of n = {k + 1} {what}; solid curve t{sub(k)},
          dashed the standard normal{q === "interval" ? ", dotted lines ±1.96" : ""}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`T for n = ${k + 1} ${what} against t with ${k} degrees of freedom; ${tiles.map((t) => `${t.k} ${t.v}`).join("; ")}`}>
          {shapes}
          <path d={path(D.normal.curve)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 4" />
          <path d={path(B.curve)} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
          {lines}
          {labels}
          <line x1={L} x2={PW - R} y1={BASE} y2={BASE} stroke="var(--border-strong)" strokeWidth={1} />
          {TICKS.map((t) => (
            <g key={t}>
              <line x1={px(t)} x2={px(t)} y1={BASE} y2={BASE + 4} stroke="var(--border-strong)" strokeWidth={1} />
              <text x={px(t)} y={BASE + 17} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>{minus(String(t))}</text>
            </g>
          ))}
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{notes.join(" ")}</p>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 10em), 1fr))", gap: 8 }}>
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
