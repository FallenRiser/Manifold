"use client";

import { useMemo, useState } from "react";
import ld from "@/data/inference/logic.json";

// The exact binomial test of a claimed accuracy p0, on a count k out of n. The top panel is the count's
// distribution if the claim were true, with the observed tail in amber (its total is the p-value) and the
// counts that would reject the claim marked under the axis. The bottom panel is the p-value of the same
// count for every claim at once: the claims where it stays above alpha are the ones the test does not
// reject, which is the matching confidence interval (Clopper-Pearson when two-sided). The last tile is the
// exact chance that a fresh test set from the world rejects the claim: the false-alarm rate when the claim
// is the truth, the power otherwise.
//
// Data: `python scripts/inference_cases.py logic` (the counts on the first n cases of your test set, and
// the truth); everything else is the binomial, computed here. The script prints p-values, intervals and
// rejection rates this lab must reproduce.

const D = ld as unknown as { truth: number; ns: number[]; k: Record<string, number> };

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;

type Side = "below" | "two" | "above";
const SIDES: { key: Side; label: string }[] = [
  { key: "below", label: "one-sided: below the claim" },
  { key: "two", label: "two-sided" },
  { key: "above", label: "one-sided: above the claim" },
];
const ALPHAS = [0.01, 0.05, 0.1];

const LOGF: number[] = [0];
for (let i = 1; i <= 500; i++) LOGF.push(LOGF[i - 1] + Math.log(i));

function pmf(n: number, p: number) {
  const lp = Math.log(p), lq = Math.log(1 - p);
  return Array.from({ length: n + 1 }, (_, j) => Math.exp(LOGF[n] - LOGF[j] - LOGF[n - j] + j * lp + (n - j) * lq));
}

// P(K <= j) and P(K >= j) for every j, each summed from its own end so small tails keep their precision.
function tails(pm: number[]) {
  const n = pm.length - 1;
  const below = new Array<number>(n + 1), above = new Array<number>(n + 1);
  let s = 0;
  for (let j = 0; j <= n; j++) { s += pm[j]; below[j] = Math.min(1, s); }
  s = 0;
  for (let j = n; j >= 0; j--) { s += pm[j]; above[j] = Math.min(1, s); }
  return { below, above };
}

function pv(below: number, above: number, side: Side) {
  if (side === "below") return below;
  if (side === "above") return above;
  return Math.min(1, 2 * Math.min(below, above));
}

// the p-value of count k when the claim is q (only the tail at k is needed)
function pAt(n: number, k: number, q: number, side: Side) {
  const lp = Math.log(q), lq = Math.log(1 - q);
  const t = (j: number) => Math.exp(LOGF[n] - LOGF[j] - LOGF[n - j] + j * lp + (n - j) * lq);
  let b = 0, a = 0;
  if (side !== "above") for (let j = 0; j <= k; j++) b += t(j);
  if (side !== "below") for (let j = n; j >= k; j--) a += t(j);
  return pv(Math.min(1, b), Math.min(1, a), side);
}

// claims not rejected: bisect each edge (the lower tail falls with q, the upper tail rises)
function notRejected(n: number, k: number, side: Side, alpha: number): [number, number] {
  const cut = side === "two" ? alpha / 2 : alpha;
  const bis = (f: (q: number) => number, rising: boolean) => {
    let lo = 1e-9, hi = 1 - 1e-9;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if ((f(mid) > cut) === rising) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  };
  const lowerTail = (q: number) => pAt(n, k, q, "below");
  const upperTail = (q: number) => pAt(n, k, q, "above");
  const lo = side === "below" || k === 0 ? 0 : bis(upperTail, true);
  const hi = side === "above" || k === n ? 1 : bis(lowerTail, false);
  return [lo, hi];
}

const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
function fmtP(v: number) {
  if (v >= 0.0001) return v.toFixed(4);
  if (v <= 0) return "0";
  const [m, e] = v.toExponential(1).split("e");
  return `${m} × 10${String(Number(e)).split("").map((c) => SUP[c] ?? c).join("")}`;
}
const fmtClaim = (q: number) => (Math.abs(q - D.truth) < 1e-12 ? q.toFixed(5) : q.toFixed(3));

const PW = 600, L = 40, R = 12;
const H1 = 170, T1 = 22, B1 = H1 - 26;
const H2 = 210, T2 = 16, B2 = H2 - 24;
const YT = [0, 0.25, 0.5, 0.75, 1];

export default function PValueLab() {
  const [n, setN] = useState(500);
  const [k, setK] = useState(D.k["500"]);
  const [p0, setP0] = useState(0.86);
  const [side, setSide] = useState<Side>("two");
  const [alpha, setAlpha] = useState(0.05);
  const yours = D.k[String(n)];
  const isTruth = Math.abs(p0 - D.truth) < 1e-12;

  const pm0 = useMemo(() => pmf(n, p0), [n, p0]);
  const t0 = useMemo(() => tails(pm0), [pm0]);
  const pTruth = useMemo(() => pmf(n, D.truth), [n]);
  const pval = pv(t0.below[k], t0.above[k], side);
  const reject = pval <= alpha;
  const rejects = useMemo(() => {
    const out: boolean[] = [];
    for (let j = 0; j <= n; j++) out.push(pv(t0.below[j], t0.above[j], side) <= alpha);
    return out;
  }, [t0, n, side, alpha]);
  const rate = pTruth.reduce((s, w, j) => (rejects[j] ? s + w : s), 0);
  const [lo, hi] = useMemo(() => notRejected(n, k, side, alpha), [n, k, side, alpha]);

  // ---- top panel: the count's distribution under the claim ----------------------------------------
  const mu = n * p0, sd = Math.sqrt(n * p0 * (1 - p0));
  let k0 = Math.max(0, Math.min(k, Math.floor(mu - 4.5 * sd - 1))), k1 = Math.min(n, Math.max(k, Math.ceil(mu + 4.5 * sd + 1)));
  while (k1 - k0 < Math.min(n, 12)) { if (k0 > 0) k0--; if (k1 - k0 < Math.min(n, 12) && k1 < n) k1++; }
  const ks = Array.from({ length: k1 - k0 + 1 }, (_, i) => k0 + i);
  const pmax = Math.max(...ks.map((j) => pm0[j]));
  const bw = (PW - L - R) / ks.length;
  const ampSide: "below" | "above" = side === "two" ? (t0.below[k] <= t0.above[k] ? "below" : "above") : side;
  const inTail = (j: number) => (ampSide === "below" ? j <= k : j >= k);
  const bx = (i: number) => L + i * bw;
  const bars = ks.map((j, i) => {
    const h = (pm0[j] / pmax) * (B1 - T1);
    const tail = inTail(j);
    return (
      <rect key={j} x={r1(bx(i) + bw * 0.12)} width={r1(Math.max(bw * 0.76, 0.6))} y={r1(B1 - h)} height={r1(h)}
        fill={tail ? AMBER : "var(--muted)"} opacity={tail ? 1 : 0.5}
        stroke={j === k ? "var(--ink)" : "none"} strokeWidth={j === k ? 1 : 0} />
    );
  });
  const strips: React.ReactNode[] = [];
  let run = -1;
  ks.forEach((j, i) => {
    const on = rejects[j];
    if (on && run < 0) run = i;
    if ((!on || i === ks.length - 1) && run >= 0) {
      const end = on ? i : i - 1;
      strips.push(<rect key={`s${run}`} x={r1(bx(run))} width={r1((end - run + 1) * bw)} y={B1 + 3} height={4} fill="var(--ink)" opacity={0.55} />);
      run = -1;
    }
  });
  const kx = r1(Math.min(PW - R - 34, Math.max(L + 34, bx(k - k0) + bw / 2)));

  // ---- bottom panel: the p-value of this count for every claim -------------------------------------
  const ph = k / n;
  const span = 4 * Math.sqrt((ph * (1 - ph) + 1 / n) / n) + 0.01;
  let x0 = Math.max(0, ph - span), x1 = Math.min(1, ph + span);
  x0 = Math.max(0, Math.min(x0, p0 - 0.02, D.truth - 0.02));
  x1 = Math.min(1, Math.max(x1, p0 + 0.02, D.truth + 0.02));
  const curve = useMemo(() => {
    const pts: [number, number][] = [];
    const m = 240;
    for (let i = 0; i <= m; i++) {
      const q = Math.min(1 - 1e-6, Math.max(1e-6, x0 + (i / m) * (x1 - x0)));
      pts.push([q, pAt(n, k, q, side)]);
    }
    return pts;
  }, [n, k, side, x0, x1]);
  const qx = (q: number) => r1(L + ((q - x0) / (x1 - x0)) * (PW - L - R));
  const qy = (v: number) => r1(T2 + (1 - v) * (B2 - T2));
  const path = curve.map(([q, v], i) => `${i ? "L" : "M"}${qx(q)} ${qy(v)}`).join(" ");
  const steps = [0.01, 0.02, 0.05, 0.1, 0.2];
  const step = steps.find((s) => (x1 - x0) / s <= 7) ?? 0.25;
  const xt: number[] = [];
  for (let t = Math.ceil(x0 / step - 1e-9) * step; t <= x1 + 1e-9; t += step) xt.push(Math.round(t * 1000) / 1000);
  const loC = Math.max(lo, x0), hiC = Math.min(hi, x1);

  // ---- readouts ------------------------------------------------------------------------------------
  const sideNote = side === "two" ? "2 × the amber tail, capped at 1" : side === "below" ? `P(K ≤ ${k})` : `P(K ≥ ${k})`;
  const lvl = Math.round((1 - alpha) * 100);
  const ivl = side === "two" ? `${lo.toFixed(4)} – ${hi.toFixed(4)}` : side === "below" ? `up to ${hi.toFixed(4)}` : `from ${lo.toFixed(4)}`;
  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: "p-value", v: fmtP(pval), s: sideNote },
    { k: `at α = ${alpha.toFixed(2)}`, v: reject ? "reject" : "not rejected", s: `the claim ${fmtClaim(p0)}` },
    { k: "claims not rejected", v: ivl, s: side === "two" ? `the ${lvl}% interval` : `a one-sided ${lvl}% bound` },
    {
      k: "fresh test sets that reject",
      v: rate.toFixed(4),
      s: isTruth ? "the claim is true: false alarms" : `the claim is false: ${(1 - rate).toFixed(4)} miss it`,
    },
  ];

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const lab: React.CSSProperties = { fontSize: 12.5, color: "var(--muted)" };
  const clampClaim = (q: number) => Math.min(0.999, Math.max(0.001, q));
  const presets: [string, number][] = [
    [`the truth, ${D.truth.toFixed(5)}`, D.truth],
    ["the report’s 0.86", 0.86],
    [`your score, ${(yours / n).toFixed(3)}`, clampClaim(Math.round((yours / n) * 1000) / 1000)],
  ];

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>test</span>
        <div role="group" aria-label="test" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {SIDES.map((s) => (
            <button key={s.key} onClick={() => setSide(s.key)} style={chip(side === s.key)} aria-pressed={side === s.key}>{s.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>cases</span>
        <div role="group" aria-label="cases" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => { setN(nn); setK(D.k[String(nn)]); }} style={chip(n === nn)} aria-pressed={n === nn}>{nn}</button>
          ))}
        </div>
        <span style={lab}>α</span>
        <div role="group" aria-label="alpha" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {ALPHAS.map((a) => (
            <button key={a} onClick={() => setAlpha(a)} style={chip(alpha === a)} aria-pressed={alpha === a}>{a.toFixed(2)}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <label style={{ ...lab, display: "flex", alignItems: "center", gap: 8, flex: "1 1 16em" }}>
          claim p₀
          <input type="range" min={1} max={999} step={1} value={Math.round(p0 * 1000)} onChange={(e) => setP0(Number(e.target.value) / 1000)}
            aria-label="claim p0" style={{ flex: 1, accentColor: AMBER }} />
          <span style={{ ...mono, color: "var(--ink)", minWidth: "4.2em" }}>{fmtClaim(p0)}</span>
        </label>
      </div>
      <div style={row}>
        <div role="group" aria-label="jump to a claim" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {presets.map(([label, v]) => (
            <button key={label} onClick={() => setP0(v)} style={chip(Math.abs(p0 - v) < 1e-12)} aria-pressed={Math.abs(p0 - v) < 1e-12}>{label}</button>
          ))}
        </div>
      </div>
      <div style={{ ...row, marginBottom: 8 }}>
        <label style={{ ...lab, display: "flex", alignItems: "center", gap: 8, flex: "1 1 16em" }}>
          right answers k
          <input type="range" min={0} max={n} step={1} value={k} onChange={(e) => setK(Number(e.target.value))}
            aria-label="right answers k" style={{ flex: 1, accentColor: AMBER }} />
          <span style={{ ...mono, color: "var(--ink)", minWidth: "4.2em" }}>{k} / {n}</span>
        </label>
        <button onClick={() => setK(yours)} style={chip(k === yours)} aria-pressed={k === yours}>your test set: {yours}</button>
      </div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          if the claim {fmtClaim(p0)} were true: the chance of each count out of {n}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H1}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`binomial distribution under the claim; p-value ${fmtP(pval)}`}>
          <line x1={L} x2={PW - R} y1={B1} y2={B1} stroke="var(--border-strong)" strokeWidth={1} />
          {bars}
          {strips}
          <line x1={kx} x2={kx} y1={T1 - 4} y2={B1} stroke="var(--ink)" strokeWidth={0.8} strokeDasharray="2 3" opacity={0.6} />
          <text x={kx} y={T1 - 8} fontSize={10.5} textAnchor="middle" fill="var(--ink)" style={mono}>{`yours: ${k}`}</text>
          <text x={r1(L + bw / 2)} y={B1 + 19} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>{`k = ${k0}`}</text>
          <text x={r1(PW - R - bw / 2)} y={B1 + 19} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{`k = ${k1}`}</text>
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>
          Amber: the counts at least as far {ampSide === "below" ? "below" : "above"} what the claim predicts as yours; their
          chances add to {fmtP(ampSide === "below" ? t0.below[k] : t0.above[k])}.{side === "two" ? " The two-sided p-value doubles that." : ""}{" "}
          The dark strip under the axis marks the counts that would reject the claim at α = {alpha.toFixed(2)}.
        </p>
      </figure>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          the p-value of {k} out of {n}, for every claim
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H2}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`p-value curve; claims not rejected ${ivl}`}>
          {hiC > loC && (
            <rect x={qx(loC)} width={r1(qx(hiC) - qx(loC))} y={T2} height={B2 - T2} fill={AMBER} opacity={0.13} />
          )}
          {YT.map((t) => (
            <g key={t}>
              <line x1={L} x2={PW - R} y1={qy(t)} y2={qy(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={L - 6} y={qy(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t === 0 ? "0" : t === 1 ? "1" : String(t)}</text>
            </g>
          ))}
          <line x1={L} x2={PW - R} y1={qy(alpha)} y2={qy(alpha)} stroke={AMBER} strokeWidth={1.2} strokeDasharray="5 3" />
          <text x={PW - R - 4} y={qy(alpha) - 5} fontSize={10.5} textAnchor="end" fill="var(--ink)" style={mono}>{`α = ${alpha.toFixed(2)}`}</text>
          {xt.map((t) => {
            const x = qx(t);
            const anchor = x < L + 14 ? "start" : x > PW - R - 14 ? "end" : "middle";
            return (
              <text key={t} x={anchor === "start" ? L : anchor === "end" ? PW - R : x} y={B2 + 17} fontSize={10.5} textAnchor={anchor} fill="var(--faint)" style={mono}>
                {t.toFixed(step < 0.1 ? 2 : 1)}
              </text>
            );
          })}
          <line x1={qx(D.truth)} x2={qx(D.truth)} y1={T2} y2={B2} stroke="var(--ink)" strokeWidth={1} strokeDasharray="1 3" />
          <text x={qx(D.truth)} y={T2 - 4} fontSize={10.5} textAnchor="middle" fill="var(--ink)" style={mono}>truth</text>
          <path d={path} fill="none" stroke="var(--ink)" strokeWidth={1.3} strokeLinejoin="round" />
          <line x1={qx(p0)} x2={qx(p0)} y1={qy(pval)} y2={B2} stroke={AMBER} strokeWidth={1} />
          <circle cx={qx(p0)} cy={qy(pval)} r={4} fill={AMBER} stroke="var(--surface)" strokeWidth={1} />
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>
          The shaded claims are the ones where the curve stays above α: the test does not reject them, and together they
          are {side === "two" ? `the ${lvl}% interval` : `a one-sided ${lvl}% bound`}. The dot is the claim {fmtClaim(p0)};
          the dotted line is the truth, {D.truth.toFixed(5)}.
        </p>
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
