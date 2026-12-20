"use client";

import { useState } from "react";
import sd from "@/data/inference/sampling.json";

// Every score is a sample. The world is 100,000 future cases with the model right on 84,293 of
// them, so the true accuracy is known. Pick a test-set size and draw test sets from the world: each
// one gives a score, and the scores pile up into the sampling distribution. Its centre sits on the
// truth and its spread is the standard error, sqrt(p(1-p)/n), which the lab draws as a bracket.
//
// The draws are real draws from the real world (1,000 per size), written by
// `python scripts/inference_cases.py sampling`. At 50, 200, 500 and 2,000 cases they are the very
// test sets the page's code cell draws, so the lab and the printed table agree to the digit.

const D = sd as unknown as { p: number; N: number; k: number; test: number; sizes: number[]; draws: number[][] };

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt = (v: number) => v.toLocaleString("en-US");

const PW = 600, PH = 230, L = 14, R = 14, T = 34, B = 30;
const X0 = 0.64, X1 = 1.0;
const px = (v: number) => r1(L + ((v - X0) / (X1 - X0)) * (PW - L - R));
const BASE = PH - B;
// A bin is a whole number of attainable scores (k/n moves in steps of 1/n), never a fraction of
// one, or the histogram aliases into a comb.
const binWidth = (n: number) => Math.max(1 / n, 0.004);
const STEPS = [1, 10, 100];

export default function SamplingLab() {
  const [si, setSi] = useState(D.sizes.indexOf(500));
  const [m, setM] = useState(0);
  const n = D.sizes[si];
  const ks = D.draws[si].slice(0, m);
  const scores = ks.map((k) => k / n);
  const w = binWidth(n);
  const se = Math.sqrt((D.p * (1 - D.p)) / n);

  // histogram, counts per bin
  const bins = new Map<number, number>();
  for (const s of scores) {
    const b = Math.floor(s / w + 1e-9);
    bins.set(b, (bins.get(b) ?? 0) + 1);
  }
  // the y scale is fixed per size: 1.3 x the normal curve's peak at all 1,000 draws, so bars grow
  // into a frame that does not jump around as you draw
  const peakAt = (draws: number) => (draws * w) / (se * Math.sqrt(2 * Math.PI));
  const yMax = 1.3 * peakAt(1000);
  const py = (c: number) => r1(BASE - (c / yMax) * (BASE - T));
  // the curve is drawn over four standard errors either side, where it has something to show; beyond
  // that it is a flat dashed line along the axis
  const c0 = Math.max(X0, D.p - 4 * se), c1 = Math.min(X1, D.p + 4 * se);
  const curve = Array.from({ length: 121 }, (_, i) => {
    const x = c0 + ((c1 - c0) * i) / 120;
    const c = peakAt(Math.max(m, 1)) * Math.exp(-0.5 * ((x - D.p) / se) ** 2);
    return `${i ? "L" : "M"}${px(x)},${py(c)}`;
  }).join(" ");

  const mean = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : NaN;
  const sdev = scores.length > 1 ? Math.sqrt(scores.reduce((a, b) => a + (b - mean) ** 2, 0) / scores.length) : NaN;
  const last = scores.length ? scores[scores.length - 1] : null;
  const draw = (k: number) => setM((v) => Math.min(1000, v + k));

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const btn: React.CSSProperties = {
    fontSize: 12.5, padding: "5px 11px", borderRadius: 8, cursor: "pointer", border: "1px solid var(--border-strong)",
    background: "var(--surface)", color: "var(--ink)",
  };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 8 }}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>cases in each test set</span>
        <div role="group" aria-label="test-set size" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.sizes.map((s, i) => (
            <button key={s} onClick={() => setSi(i)} style={chip(i === si)} aria-pressed={i === si}>{fmt(s)}</button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {STEPS.map((k) => (
          <button key={k} onClick={() => draw(k)} disabled={m >= 1000} style={{ ...btn, opacity: m >= 1000 ? 0.5 : 1 }}>
            {k === 1 ? "draw a test set" : `draw ${k}`}
          </button>
        ))}
        <button onClick={() => setM(1000)} disabled={m >= 1000} style={{ ...btn, opacity: m >= 1000 ? 0.5 : 1 }}>all 1,000</button>
        <button onClick={() => setM(0)} style={{ ...btn, color: "var(--muted)" }}>clear</button>
      </div>

      <figure style={{ margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" }}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          the score on each test set, {fmt(m)} {m === 1 ? "test set" : "test sets"} of {fmt(n)} cases
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${PH}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`histogram of ${m} test-set scores at ${n} cases each, centred on the true accuracy ${D.p.toFixed(3)}`}>
          {/* one standard error either side of the truth */}
          <line x1={px(D.p - se)} x2={px(D.p + se)} y1={14} y2={14} stroke={AMBER} strokeWidth={2} />
          <line x1={px(D.p - se)} x2={px(D.p - se)} y1={9} y2={19} stroke={AMBER} strokeWidth={2} />
          <line x1={px(D.p + se)} x2={px(D.p + se)} y1={9} y2={19} stroke={AMBER} strokeWidth={2} />
          <text x={px(D.p + se) + 6} y={18} fontSize={11} fill="var(--muted)">±1 standard error = {se.toFixed(4)}</text>

          {[...bins.entries()].map(([b, c]) => {
            const x0 = px(b * w), x1 = px((b + 1) * w);
            return <rect key={b} x={x0} y={py(c)} width={Math.max(0.8, r1(x1 - x0 - 0.6))} height={r1(BASE - py(c))}
              fill={AMBER} opacity={0.55} />;
          })}
          {m > 0 && <path d={curve} fill="none" stroke="var(--muted)" strokeWidth={1.25} strokeDasharray="4 3" />}

          <line x1={px(D.p)} x2={px(D.p)} y1={T - 6} y2={BASE} stroke="var(--ink)" strokeWidth={1.5} />
          <text x={px(D.p) - 5} y={T + 6} fontSize={11} textAnchor="end" fill="var(--ink)">truth {D.p.toFixed(3)}</text>

          {last !== null && (
            <g>
              <line x1={px(last)} x2={px(last)} y1={BASE} y2={BASE + 7} stroke="var(--ink)" strokeWidth={2} />
              <circle cx={px(last)} cy={BASE + 9} r={3.5} fill="var(--ink)" />
            </g>
          )}
          <line x1={L} x2={PW - R} y1={BASE} y2={BASE} stroke="var(--border-strong)" strokeWidth={1} />
          {[0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1].map((v) => (
            <text key={v} x={px(v)} y={PH - 6} fontSize={10.5} textAnchor="middle" fill="var(--faint)">{v.toFixed(2)}</text>
          ))}
        </svg>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", fontSize: 11.5, color: "var(--muted)", padding: "0 4px" }}>
          <span><span aria-hidden style={{ display: "inline-block", width: 10, height: 10, background: AMBER, opacity: 0.55, marginRight: 5, verticalAlign: "-1px" }} />test sets with that score</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 14, borderTop: "1.5px dashed var(--muted)", verticalAlign: "3px", marginRight: 5 }} />normal curve, sd = standard error</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 7, height: 7, borderRadius: 9, background: "var(--ink)", marginRight: 5 }} />the latest test set</span>
        </div>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 7.25em), 1fr))", gap: 8 }}>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>latest test set</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{last === null ? "—" : last.toFixed(n >= 1000 ? 4 : 3)}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{last === null ? "draw one" : `${fmt(ks[ks.length - 1])} of ${fmt(n)} right`}</div>
        </div>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>mean of the scores</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{Number.isNaN(mean) ? "—" : mean.toFixed(4)}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>the truth is {D.p.toFixed(5)}</div>
        </div>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>sd of the scores</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{Number.isNaN(sdev) ? "—" : sdev.toFixed(4)}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>over {fmt(m)} test sets</div>
        </div>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>√(p(1−p)/n)</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{se.toFixed(4)}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>no test sets needed</div>
        </div>
      </div>
    </div>
  );
}
