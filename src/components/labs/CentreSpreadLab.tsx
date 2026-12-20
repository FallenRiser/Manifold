"use client";

import { useState } from "react";
import ds from "@/data/inference/describe.json";

// Centre and spread, and what a few extreme values do to each. Two samples:
//
//   * the model's loss on each of your 500 test cases (real, from the running world): leave out
//     the k largest and watch which summaries move;
//   * ten numbers, nine fixed and one on a slider: drag the tenth from ordinary to absurd.
//
// Both show the mean and the median on the axis, a bracket for mean ± 1 sd, and a box plot below
// (quartiles, whiskers to the last value inside the 1.5 × IQR fences, points beyond them marked).
// Quantiles use numpy's default rule (position q(n − 1), interpolated) so every number here agrees
// with the page's code. Losses written by `python scripts/inference_cases.py describe`.

const LOSS = (ds as unknown as { loss: number[] }).loss; // sorted ascending
const NINE = [14, 16, 17, 19, 20, 21, 22, 24, 26];

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;

type Stats = { n: number; mean: number; median: number; sd: number; q1: number; q3: number; lo: number; hi: number; flagged: number[] };

function stats(sorted: number[]): Stats {
  const n = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(sorted.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  const q = (p: number) => {
    const pos = p * (n - 1), lo = Math.floor(pos);
    return lo + 1 < n ? sorted[lo] + (pos - lo) * (sorted[lo + 1] - sorted[lo]) : sorted[lo];
  };
  const q1 = q(0.25), q3 = q(0.75), iqr = q3 - q1;
  const fenceLo = q1 - 1.5 * iqr, fenceHi = q3 + 1.5 * iqr;
  const inside = sorted.filter((v) => v >= fenceLo && v <= fenceHi);
  return { n, mean, median: q(0.5), sd, q1, q3, lo: inside[0], hi: inside[inside.length - 1], flagged: sorted.filter((v) => v < fenceLo || v > fenceHi) };
}

const BASE = stats(LOSS);
const PW = 600, PH = 250, L = 14, R = 14;
const HIST_T = 44, HIST_B = 168, BOX_Y = 196, AXIS_Y = 222;

export default function CentreSpreadLab() {
  const [mode, setMode] = useState<0 | 1>(0);
  const [k, setK] = useState(0);
  const [v, setV] = useState(20);

  const real = mode === 0;
  const data = real ? LOSS.slice(0, LOSS.length - k) : [...NINE, v].sort((a, b) => a - b);
  const left = real ? LOSS.slice(LOSS.length - k) : [];
  const s = stats(data);
  const X0 = real ? -0.6 : 0, X1 = real ? 5.2 : 200;
  const px = (x: number) => r1(L + ((x - X0) / (X1 - X0)) * (PW - L - R));

  // histogram for the losses (bins of 0.1, fixed scale), dots for the ten numbers
  const W = 0.1;
  const bins = new Map<number, number>();
  if (real) for (const x of data) { const b = Math.floor(x / W + 1e-9); bins.set(b, (bins.get(b) ?? 0) + 1); }
  const YMAX = 160; // the tallest bin of all 500 holds 155 cases (losses below 0.1)
  const hy = (c: number) => r1(HIST_B - (Math.min(c, YMAX) / YMAX) * (HIST_B - HIST_T));
  const dots: { x: number; y: number; mine: boolean }[] = [];
  if (!real) {
    // equal values stack upwards; the tenth number sits on top of any fixed one it equals
    const seen = new Map<number, number>();
    for (const x of NINE) {
      const j = seen.get(x) ?? 0;
      seen.set(x, j + 1);
      dots.push({ x, y: HIST_B - 8 - j * 15, mine: false });
    }
    dots.push({ x: v, y: HIST_B - 8 - (seen.get(v) ?? 0) * 15, mine: true });
  }

  const sdLo = s.mean - s.sd, sdHi = s.mean + s.sd;
  // labels for the two centre lines: the higher one to the right of its line; the lower one to the
  // left of its line when it fits, otherwise stacked under the first so it never leaves the chart
  const meanHigh = s.mean >= s.median;
  const hiV = Math.max(s.mean, s.median), loV = Math.min(s.mean, s.median);
  const hiLabel = `${meanHigh ? "mean" : "median"} ${(real ? hiV.toFixed(4) : hiV.toFixed(2))}`;
  const loLabel = `${meanHigh ? "median" : "mean"} ${(real ? loV.toFixed(4) : loV.toFixed(2))}`;
  const loLeft = px(loV) - 5 - loLabel.length * 6.4 >= (real ? px(0) : L);
  const fmt = (x: number) => (real ? x.toFixed(4) : x.toFixed(2));
  const pct = (now: number, was: number) => {
    const c = (100 * (now - was)) / was;
    return `${c > 0 ? "+" : c < 0 ? "−" : "±"}${Math.abs(c).toFixed(1)}% vs all 500`;
  };

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const TILES: [string, number, number][] = [["mean", s.mean, BASE.mean], ["median", s.median, BASE.median], ["sd", s.sd, BASE.sd], ["IQR", s.q3 - s.q1, BASE.q3 - BASE.q1]];

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div role="group" aria-label="sample" style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
        <button onClick={() => setMode(0)} style={chip(real)} aria-pressed={real}>your 500 test cases&rsquo; losses</button>
        <button onClick={() => setMode(1)} style={chip(!real)} aria-pressed={!real}>ten numbers</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 12px", marginBottom: 10 }}>
        {real ? (
          <>
            <label htmlFor="csl-k" style={{ fontSize: 13, color: "var(--muted)" }}>leave out the largest</label>
            <input id="csl-k" type="range" min={0} max={50} step={1} value={k} onChange={(e) => setK(Number(e.target.value))}
              style={{ flex: "1 1 10em", maxWidth: 260, accentColor: AMBER }} aria-valuetext={`${k} cases left out`} />
            <span style={{ ...mono, fontSize: 13, color: "var(--ink)", minWidth: "7em" }}>{k} {k === 1 ? "case" : "cases"} ({(k / 5).toFixed(1)}%)</span>
          </>
        ) : (
          <>
            <label htmlFor="csl-v" style={{ fontSize: 13, color: "var(--muted)" }}>the tenth number</label>
            <input id="csl-v" type="range" min={0} max={200} step={1} value={v} onChange={(e) => setV(Number(e.target.value))}
              style={{ flex: "1 1 10em", maxWidth: 260, accentColor: AMBER }} />
            <span style={{ ...mono, fontSize: 13, color: "var(--ink)", minWidth: "3em" }}>{v}</span>
          </>
        )}
      </div>

      <figure style={{ margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" }}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          {real ? `the loss on each test case, ${s.n} of 500` : "nine fixed numbers and the one you move"}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${PH}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`${real ? "histogram of per-case losses" : "dot plot of ten numbers"}: mean ${fmt(s.mean)}, median ${fmt(s.median)}, sd ${fmt(s.sd)}`}>
          {real && (
            <g>
              <rect x={px(X0)} y={HIST_T - 30} width={r1(px(0) - px(X0))} height={AXIS_Y - HIST_T + 30} fill="var(--surface-2)" />
              <text x={px(X0) + 4} y={HIST_B - 4} fontSize={10} fill="var(--faint)">no loss</text>
              <text x={px(X0) + 4} y={HIST_B + 8} fontSize={10} fill="var(--faint)">is below 0</text>
            </g>
          )}
          {/* mean ± 1 sd */}
          <line x1={px(Math.max(X0, sdLo))} x2={px(Math.min(X1, sdHi))} y1={18} y2={18} stroke={AMBER} strokeWidth={2} />
          {sdLo >= X0 && <line x1={px(sdLo)} x2={px(sdLo)} y1={13} y2={23} stroke={AMBER} strokeWidth={2} />}
          {sdHi <= X1 && <line x1={px(sdHi)} x2={px(sdHi)} y1={13} y2={23} stroke={AMBER} strokeWidth={2} />}
          <text x={px(Math.max(X0, sdLo)) + 2} y={10} fontSize={10.5} fill="var(--muted)">mean ± 1 sd</text>

          {real && [...bins.entries()].map(([b, c]) => (
            <rect key={b} x={px(b * W)} y={hy(c)} width={Math.max(0.8, r1(px((b + 1) * W) - px(b * W) - 0.6))} height={r1(HIST_B - hy(c))} fill={AMBER} opacity={0.5} />
          ))}
          {real && left.map((x, i) => (
            <line key={i} x1={px(x)} x2={px(x)} y1={HIST_B - 10} y2={HIST_B} stroke="var(--bad)" strokeWidth={1.5} opacity={0.8} />
          ))}
          {!real && dots.map((d, i) => (
            <circle key={i} cx={px(d.x)} cy={d.y} r={6} fill={d.mine ? "var(--bad)" : AMBER} opacity={d.mine ? 0.9 : 0.6} />
          ))}

          {/* mean and median */}
          <line x1={px(s.mean)} x2={px(s.mean)} y1={HIST_T - 8} y2={HIST_B} stroke={AMBER} strokeWidth={2} />
          <line x1={px(s.median)} x2={px(s.median)} y1={HIST_T - 8} y2={HIST_B} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={px(hiV) + 5} y={HIST_T} fontSize={11} fill={meanHigh ? AMBER : "var(--ink)"}>{hiLabel}</text>
          <text x={loLeft ? px(loV) - 5 : px(hiV) + 5} y={HIST_T + 13} fontSize={11} textAnchor={loLeft ? "end" : "start"}
            fill={meanHigh ? "var(--ink)" : AMBER}>{loLabel}</text>

          {/* box plot */}
          <line x1={px(s.lo)} x2={px(s.q1)} y1={BOX_Y} y2={BOX_Y} stroke="var(--muted)" strokeWidth={1.25} />
          <line x1={px(s.q3)} x2={px(s.hi)} y1={BOX_Y} y2={BOX_Y} stroke="var(--muted)" strokeWidth={1.25} />
          <line x1={px(s.lo)} x2={px(s.lo)} y1={BOX_Y - 5} y2={BOX_Y + 5} stroke="var(--muted)" strokeWidth={1.25} />
          <line x1={px(s.hi)} x2={px(s.hi)} y1={BOX_Y - 5} y2={BOX_Y + 5} stroke="var(--muted)" strokeWidth={1.25} />
          <rect x={px(s.q1)} y={BOX_Y - 9} width={Math.max(1, r1(px(s.q3) - px(s.q1)))} height={18} fill="color-mix(in srgb, var(--c-fundamentals) 22%, var(--surface))" stroke="var(--muted)" strokeWidth={1.25} />
          <line x1={px(s.median)} x2={px(s.median)} y1={BOX_Y - 9} y2={BOX_Y + 9} stroke="var(--ink)" strokeWidth={1.75} />
          {s.flagged.map((x, i) => (
            <circle key={i} cx={px(x)} cy={BOX_Y} r={2.4} fill="none" stroke="var(--muted)" strokeWidth={1} />
          ))}

          <line x1={L} x2={PW - R} y1={AXIS_Y} y2={AXIS_Y} stroke="var(--border-strong)" strokeWidth={1} />
          {(real ? [0, 1, 2, 3, 4, 5] : [0, 25, 50, 75, 100, 125, 150, 175, 200]).map((t) => (
            <text key={t} x={px(t)} y={AXIS_Y + 16} fontSize={10.5} textAnchor="middle" fill="var(--faint)">{t}</text>
          ))}
        </svg>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", fontSize: 11.5, color: "var(--muted)", padding: "0 4px" }}>
          <span><span aria-hidden style={{ display: "inline-block", width: 14, borderTop: `2px solid ${AMBER}`, verticalAlign: "3px", marginRight: 5 }} />mean</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 14, borderTop: "1.5px dashed var(--ink)", verticalAlign: "3px", marginRight: 5 }} />median</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 12, height: 8, background: "color-mix(in srgb, var(--c-fundamentals) 22%, var(--surface))", border: "1px solid var(--muted)", verticalAlign: "-1px", marginRight: 5 }} />middle half (IQR)</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 6, height: 6, borderRadius: 9, border: "1px solid var(--muted)", marginRight: 5 }} />beyond 1.5 × IQR</span>
          {real && k > 0 && <span><span aria-hidden style={{ display: "inline-block", width: 2, height: 10, background: "var(--bad)", verticalAlign: "-1px", marginRight: 5 }} />left out</span>}
        </div>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 7.25em), 1fr))", gap: 8 }}>
        {TILES.map(([name, now, was]) => (
          <div key={name} style={tile}>
            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{name}</div>
            <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{fmt(now)}</div>
            <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{real ? (k ? pct(now, was) : "all 500 cases") : "of the ten"}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
        The 1.5 × IQR rule marks <strong style={{ color: "var(--ink)" }}>{s.flagged.length}</strong> of {s.n} as outliers.
      </div>
    </div>
  );
}
