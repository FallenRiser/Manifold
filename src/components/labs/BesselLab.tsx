"use client";

import { useMemo, useRef, useState } from "react";
import bd from "@/data/inference/bessel.json";

// Estimators, bias and the n − 1. The population is the model's log-loss on every one of the
// world's 100,000 cases, so the true variance is known. Draw samples of n cases, apply both recipes
// to each (divide the squared distances from the sample's own mean by n, or by n − 1), and watch the
// running average of each recipe settle: the first at (n − 1)/n of the truth, the second on it.
//
// The population is written by `python scripts/inference_cases.py estimators`, to three decimals as
// (value, count) pairs; rounding moves the true variance in the sixth decimal. The samples are drawn
// here, with independent draws (with replacement) from a seeded generator, so "clear" replays them.

const D = bd as unknown as { N: number; v: number[]; c: number[] };

const CUM = (() => {
  const a = new Int32Array(D.c.length);
  let s = 0;
  D.c.forEach((c, i) => { s += c; a[i] = s; });
  return a;
})();
const VALS = D.v.map((t) => t / 1000);
const MU = D.v.reduce((s, t, i) => s + t * D.c[i], 0) / 1000 / D.N;
const SIGMA2 = D.v.reduce((s, t, i) => s + D.c[i] * (t / 1000 - MU) ** 2, 0) / D.N;
const SIGMA = Math.sqrt(SIGMA2);

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// the case whose cumulative count first passes u: a uniform draw from the 100,000
function at(u: number) {
  let lo = 0, hi = CUM.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (CUM[mid] > u) hi = mid; else lo = mid + 1;
  }
  return VALS[lo];
}

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt = (v: number) => v.toLocaleString("en-US");
const SIZES = [2, 3, 5, 10, 30];
const STEPS = [1, 100, 1000, 10000];
const CAP = 50000;

// the latest sample, on the loss axis
const SW = 600, SH = 102, SL = 14, SR = 14, SMAX = 5;
const sx = (v: number) => r1(SL + (Math.min(v, SMAX) / SMAX) * (SW - SL - SR));
const SY = 50;

// running averages against samples drawn, log scale
const CW = 600, CH = 250, CL = 40, CR = 92, CT = 16, CB = 36;

export default function BesselLab() {
  const [n, setN] = useState(5);
  const [mode, setMode] = useState<"var" | "sd">("var");
  const [est, setEst] = useState<number[]>([]); // each sample's variance, dividing by n
  const [last, setLast] = useState<number[] | null>(null);
  const rng = useRef<(() => number) | null>(null);

  const reset = (size: number) => {
    rng.current = mulberry32(1000 + size);
    setEst([]);
    setLast(null);
  };
  const pick = (size: number) => { setN(size); reset(size); };
  const draw = (k: number) => {
    if (!rng.current) rng.current = mulberry32(1000 + n);
    const r = rng.current;
    const m = Math.min(k, CAP - est.length);
    if (m <= 0) return;
    const add: number[] = [];
    let sample: number[] = [];
    for (let j = 0; j < m; j++) {
      sample = Array.from({ length: n }, () => at(Math.floor(r() * D.N)));
      const mean = sample.reduce((a, b) => a + b, 0) / n;
      add.push(sample.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
    }
    setEst((e) => e.concat(add));
    setLast(sample);
  };

  const R = est.length;
  const up = n / (n - 1); // ÷(n − 1) is ÷n times n/(n − 1), sample by sample
  const sd = mode === "sd";
  const truth = sd ? SIGMA : SIGMA2;

  const { pref, below } = useMemo(() => {
    const p = new Float64Array(est.length + 1);
    let b = 0;
    for (let i = 0; i < est.length; i++) {
      const v = sd ? Math.sqrt(est[i]) : est[i];
      p[i + 1] = p[i] + v;
      if (est[i] * up < SIGMA2) b++;
    }
    return { pref: p, below: b };
  }, [est, sd, up]);

  const avgN = R ? pref[R] / R : NaN;
  const avgU = R ? avgN * (sd ? Math.sqrt(up) : up) : NaN;

  // chart geometry
  const E = Math.max(2, Math.ceil(Math.log10(Math.max(R, 1)) - 1e-9));
  const W = CW - CL - CR;
  const cx = (i: number) => r1(CL + (Math.log10(i) / E) * W);
  const YMAX = sd ? 1.0 : 0.9;
  const yTicks = sd ? [0, 0.2, 0.4, 0.6, 0.8, 1.0] : [0, 0.2, 0.4, 0.6, 0.8];
  const cy = (v: number) => r1(CT + (1 - Math.min(Math.max(v, 0), YMAX) / YMAX) * (CH - CT - CB));
  const idx: number[] = [];
  if (R > 0) {
    const P = Math.min(R, 400);
    let prev = 0;
    for (let j = 0; j < P; j++) {
      const i = R <= 400 ? j + 1 : Math.max(1, Math.round(10 ** ((j / (P - 1)) * Math.log10(R))));
      if (i > prev) { idx.push(i); prev = i; }
    }
  }
  const path = (scale: number) =>
    idx.map((i, j) => `${j ? "L" : "M"}${cx(i)},${cy((pref[i] / i) * scale)}`).join(" ");
  const yT = cy(truth);
  const target = SIGMA2 * (n - 1) / n;
  const yG = cy(target);
  // labels in the right margin: truth centred on its line, the ÷n target pushed below it if close
  const gLabel = Math.max(yG + 4, yT + 30);

  // the latest sample
  const lastMean = last ? last.reduce((a, b) => a + b, 0) / n : NaN;
  const ssBar = last ? last.reduce((a, b) => a + (b - lastMean) ** 2, 0) : NaN;
  const ssMu = last ? last.reduce((a, b) => a + (b - MU) ** 2, 0) : NaN;
  const beyond = last ? last.filter((v) => v > SMAX) : [];

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const btn: React.CSSProperties = {
    fontSize: 12.5, padding: "5px 11px", borderRadius: 8, cursor: "pointer", border: "1px solid var(--border-strong)",
    background: "var(--surface)", color: "var(--ink)",
  };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const sum: React.CSSProperties = { display: "inline-block", whiteSpace: "nowrap", marginRight: 18 };
  const full = R >= CAP;
  const what = sd ? "sd" : "variance";

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 8 }}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>cases in each sample</span>
        <div role="group" aria-label="sample size" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {SIZES.map((s) => (
            <button key={s} onClick={() => pick(s)} style={chip(s === n)} aria-pressed={s === n}>{s}</button>
          ))}
        </div>
        <div role="group" aria-label="what to estimate" style={{ display: "flex", flexWrap: "wrap", gap: 5, marginLeft: "auto" }}>
          <button onClick={() => setMode("var")} style={chip(!sd)} aria-pressed={!sd}>variance</button>
          <button onClick={() => setMode("sd")} style={chip(sd)} aria-pressed={sd}>standard deviation</button>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {STEPS.map((k) => (
          <button key={k} onClick={() => draw(k)} disabled={full} style={{ ...btn, opacity: full ? 0.5 : 1 }}>
            {k === 1 ? "draw a sample" : `draw ${fmt(k)}`}
          </button>
        ))}
        <button onClick={() => reset(n)} style={{ ...btn, color: "var(--muted)" }}>clear</button>
      </div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          the latest sample: {n} cases&rsquo; losses
        </figcaption>
        <svg viewBox={`0 0 ${SW} ${SH}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={last ? `the latest sample of ${n} losses, with its mean ${lastMean.toFixed(3)} and the true mean ${MU.toFixed(3)}` : "no sample drawn yet"}>
          <line x1={SL} x2={SW - SR} y1={SY} y2={SY} stroke="var(--border-strong)" strokeWidth={1} />
          {[0, 1, 2, 3, 4, 5].map((v) => (
            <g key={v}>
              <line x1={sx(v)} x2={sx(v)} y1={SY + 13} y2={SY + 17} stroke="var(--faint)" strokeWidth={1} />
              <text x={sx(v)} y={SY + 27} fontSize={10.5} textAnchor="middle" fill="var(--faint)">{v}</text>
            </g>
          ))}
          <line x1={sx(MU)} x2={sx(MU)} y1={SY - 26} y2={SY + 12} stroke="var(--ink)" strokeWidth={1.5} />
          <text x={sx(MU) + 5} y={SY - 30} fontSize={11} fill="var(--ink)">true mean {MU.toFixed(3)}</text>
          {last && (
            <g>
              {last.map((v, i) => (
                <circle key={i} cx={sx(v)} cy={r1(SY + (((i * 37) % 9) - 4) * 2.2)} r={4}
                  fill={v > SMAX ? "var(--surface)" : AMBER} fillOpacity={v > SMAX ? 1 : 0.75}
                  stroke={v > SMAX ? AMBER : "var(--surface)"} strokeWidth={v > SMAX ? 1.5 : 0.8} />
              ))}
              <line x1={sx(lastMean)} x2={sx(lastMean)} y1={SY - 12} y2={SY + 22} stroke={AMBER} strokeWidth={2.5} />
              <text x={sx(lastMean) > SW - 150 ? sx(lastMean) - 5 : sx(lastMean) + 5} y={SY + 46} fontSize={11}
                textAnchor={sx(lastMean) > SW - 150 ? "end" : "start"} fill="var(--ink)">
                sample mean {lastMean.toFixed(3)}
              </text>
              {beyond.length > 0 && (
                <text x={SW - SR} y={SY - 30} fontSize={11} textAnchor="end" fill="var(--muted)">
                  {beyond.length} beyond {SMAX}, up to {Math.max(...beyond).toFixed(2)}
                </text>
              )}
            </g>
          )}
        </svg>
        <div style={{ ...mono, fontSize: 11.5, color: "var(--muted)", padding: "2px 4px 0", lineHeight: 1.6 }}>
          {last ? (
            <>
              <span style={sum}>from x̄: Σ(x − x̄)² = {ssBar.toFixed(3)}</span>
              <span style={sum}>from μ: Σ(x − μ)² = {ssMu.toFixed(3)}</span>
              <span style={sum}>the gap, n(x̄ − μ)² = {(n * (lastMean - MU) ** 2).toFixed(3)}</span>
            </>
          ) : (
            <span>draw a sample to see it</span>
          )}
        </div>
      </figure>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          the average {what} estimate so far, over {fmt(R)} {R === 1 ? "sample" : "samples"} of {n}
        </figcaption>
        <svg viewBox={`0 0 ${CW} ${CH}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`running averages of the two ${what} recipes over ${R} samples, against the truth ${truth.toFixed(4)}`}>
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={CL} x2={CW - CR} y1={cy(v)} y2={cy(v)} stroke="var(--border)" strokeWidth={1} />
              <text x={CL - 6} y={cy(v) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)">{v.toFixed(1)}</text>
            </g>
          ))}
          {Array.from({ length: E + 1 }, (_, e) => (
            <g key={e}>
              <line x1={r1(CL + (e / E) * W)} x2={r1(CL + (e / E) * W)} y1={CH - CB} y2={CH - CB + 4} stroke="var(--faint)" strokeWidth={1} />
              <text x={r1(CL + (e / E) * W)} y={CH - CB + 16} fontSize={10.5} textAnchor="middle" fill="var(--faint)">{fmt(10 ** e)}</text>
            </g>
          ))}
          <text x={r1(CL + W / 2)} y={CH - 4} fontSize={10.5} textAnchor="middle" fill="var(--muted)">samples drawn (log scale)</text>

          <line x1={CL} x2={CW - CR} y1={yT} y2={yT} stroke="var(--ink)" strokeWidth={1.5} />
          <text x={CW - CR + 6} y={yT - 3} fontSize={11} fill="var(--ink)">truth</text>
          <text x={CW - CR + 6} y={yT + 10} fontSize={11} fill="var(--ink)" style={mono}>{truth.toFixed(4)}</text>
          {!sd && (
            <g>
              <line x1={CL} x2={CW - CR} y1={yG} y2={yG} stroke="var(--muted)" strokeWidth={1.25} strokeDasharray="5 4" />
              <text x={CW - CR + 6} y={gLabel} fontSize={11} fill="var(--muted)">÷ n settles</text>
              <text x={CW - CR + 6} y={gLabel + 13} fontSize={11} fill="var(--muted)" style={mono}>at {target.toFixed(4)}</text>
            </g>
          )}

          {idx.length > 1 && (
            <g>
              <path d={path(1)} fill="none" stroke="var(--ink)" strokeOpacity={0.5} strokeWidth={1.6} />
              <path d={path(sd ? Math.sqrt(up) : up)} fill="none" stroke={AMBER} strokeWidth={2.2} />
            </g>
          )}
          {idx.length === 1 && (
            <g>
              <circle cx={cx(1)} cy={cy(avgN)} r={3} fill="var(--ink)" fillOpacity={0.5} />
              <circle cx={cx(1)} cy={cy(avgU)} r={3.5} fill={AMBER} />
            </g>
          )}
          <line x1={CL} x2={CW - CR} y1={CH - CB} y2={CH - CB} stroke="var(--border-strong)" strokeWidth={1} />
        </svg>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", fontSize: 11.5, color: "var(--muted)", padding: "0 4px" }}>
          <span><span aria-hidden style={{ display: "inline-block", width: 14, borderTop: `2.2px solid ${AMBER}`, verticalAlign: "3px", marginRight: 5 }} />divide by n − 1</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 14, borderTop: "1.6px solid var(--ink)", opacity: 0.5, verticalAlign: "3px", marginRight: 5 }} />divide by n</span>
          <span><span aria-hidden style={{ display: "inline-block", width: 14, borderTop: "1.5px solid var(--ink)", verticalAlign: "3px", marginRight: 5 }} />the world&rsquo;s true {what}</span>
        </div>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 7.25em), 1fr))", gap: 8 }}>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>average, ÷ n</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{R ? avgN.toFixed(4) : "—"}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{R ? `${(avgN / truth).toFixed(3)} × truth` : "draw some samples"}</div>
        </div>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>average, ÷ (n − 1)</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{R ? avgU.toFixed(4) : "—"}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{R ? `${(avgU / truth).toFixed(3)} × truth` : "draw some samples"}</div>
        </div>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>true {what}</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{truth.toFixed(4)}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>all {fmt(D.N)} cases</div>
        </div>
        <div style={tile}>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>÷ (n − 1) below the truth</div>
          <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{R ? `${Math.round((100 * below) / R)}%` : "—"}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)" }}>of {fmt(R)} {R === 1 ? "sample" : "samples"}</div>
        </div>
      </div>
    </div>
  );
}
