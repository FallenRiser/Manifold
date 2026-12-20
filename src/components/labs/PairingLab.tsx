"use client";

import { useEffect, useState } from "react";
import pd from "@/data/inference/pairing.json";

// The early model (fitted to the first 200 training rows) against the model, by each case's log-loss. A test
// set is n cases drawn with replacement from a fixed pool of 10,000 world cases. "Same cases" scores both
// models on one draw, so each case gives a pair; "separate cases" gives each model a draw of its own. Every
// test set is judged two ways: Welch's t on the two columns as independent samples, and the paired t on the
// differences (same cases only).
//
// Test set i is drawn from mulberry32 seeded by (i, n, design, batch), so a Python port reproduces every one.
// Data: `python scripts/inference_cases.py ttests` (the pool, both losses in thousandths, and each setting's
// long-run rejection rate over 20,000 test sets, which the tally converges to).

const D = pd as unknown as {
  ns: number[]; reps: number; gap: number; worldGap: number; lm: number[]; le: number[]; rate: Record<string, number>;
};
const POOL = D.lm.length;

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const minus = (s: string) => s.replace(/^-/, "−");
const MAX = 2000;
const SHOW = 20;
const HALF: Record<number, number> = { 50: 0.5, 100: 0.4, 500: 0.16, 2000: 0.08 };

type Design = "same" | "sep";
type Result = { mA: number; mB: number; r: number; gap: number; seW: number; dfW: number; pW: number; seP: number; pP: number };

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const seedFor = (i: number, n: number, design: Design, batch: number) =>
  (Math.imul(i + 1 + batch * 100003, 0x9e3779b1) ^ (n * 31 + (design === "sep" ? 17 : 0))) | 0;

// the model is scored on cases I, the early model on cases J (J = I when they share a test set)
function draw(i: number, n: number, design: Design, batch: number) {
  const rand = mulberry32(seedFor(i, n, design, batch));
  const I = new Int32Array(n);
  for (let j = 0; j < n; j++) I[j] = Math.floor(rand() * POOL);
  if (design === "same") return { I, J: I };
  const J = new Int32Array(n);
  for (let j = 0; j < n; j++) J[j] = Math.floor(rand() * POOL);
  return { I, J };
}

// ---- Student's t tail, through the regularised incomplete beta function ----------------------------
const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1;
  let s = LANCZOS[0];
  for (let k = 1; k < 9; k++) s += LANCZOS[k] / (x + k);
  const t = x + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
}
function betacf(a: number, b: number, x: number) {
  const TINY = 1e-300;
  let c = 1, d = 1 - ((a + b) * x) / (a + 1);
  d = 1 / (Math.abs(d) < TINY ? TINY : d);
  let h = d;
  for (let m = 1; m <= 2000; m++) {
    const m2 = 2 * m;
    for (const aa of [(m * (b - m) * x) / ((a - 1 + m2) * (a + m2)), (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2))]) {
      d = 1 + aa * d; d = 1 / (Math.abs(d) < TINY ? TINY : d);
      c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
      h *= d * c;
    }
    if (Math.abs(d * c - 1) < 1e-15) break;
  }
  return h;
}
function ibeta(x: number, a: number, b: number) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}
const pTwo = (t: number, df: number) => ibeta(df / (df + t * t), df / 2, 0.5);   // 2 P(T > |t|)

function analyse(I: Int32Array, J: Int32Array): Result {
  const n = I.length;
  let sA = 0, sB = 0;
  for (let j = 0; j < n; j++) { sA += D.le[J[j]] / 1000; sB += D.lm[I[j]] / 1000; }
  const mA = sA / n, mB = sB / n;
  let vA = 0, vB = 0, cAB = 0;
  for (let j = 0; j < n; j++) {
    const a = D.le[J[j]] / 1000 - mA, b = D.lm[I[j]] / 1000 - mB;
    vA += a * a; vB += b * b; cAB += a * b;
  }
  vA /= n - 1; vB /= n - 1; cAB /= n - 1;
  const gap = mA - mB;
  const a1 = vA / n, b1 = vB / n;
  const seW = Math.sqrt(a1 + b1);
  const dfW = (a1 + b1) ** 2 / ((a1 * a1 + b1 * b1) / (n - 1));
  const seP = Math.sqrt(Math.max(0, vA + vB - 2 * cAB) / n);
  return { mA, mB, r: cAB / Math.sqrt(vA * vB), gap, seW, dfW, pW: pTwo(gap / seW, dfW), seP, pP: pTwo(gap / seP, n - 1) };
}

// the two-sided 5% point of t on df degrees of freedom, by bisection on the tail
function t975(df: number) {
  let lo = 1.9, hi = 13;
  for (let k = 0; k < 50; k++) {
    const mid = (lo + hi) / 2;
    if (pTwo(mid, df) > 0.05) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const fmtP = (p: number) => (p < 0.001 ? "< 0.001" : p.toFixed(3));

export default function PairingLab() {
  const [design, setDesign] = useState<Design>("same");
  const [n, setN] = useState(500);
  const [batch, setBatch] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [latest, setLatest] = useState<{ I: Int32Array; J: Int32Array } | null>(null);

  const run = (count: number, from: Result[] = results, nn = n, dd = design, bb = batch) => {
    const out = from.slice();
    const stop = Math.min(MAX, out.length + count);
    let last = null;
    for (let i = out.length; i < stop; i++) {
      last = draw(i, nn, dd, bb);
      out.push(analyse(last.I, last.J));
    }
    setResults(out);
    if (last) setLatest(last);
  };
  useEffect(() => { run(20, [], 500, "same", 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (nn: number, dd: Design) => {
    const b = batch + 1;
    setBatch(b); setN(nn); setDesign(dd);
    run(20, [], nn, dd, b);
  };

  const total = results.length;
  const same = design === "same";
  const kW = results.filter((x) => x.pW <= 0.05).length;
  const kP = results.filter((x) => x.pP <= 0.05).length;
  const pct = (k: number) => (total ? `${((k / total) * 100).toFixed(1)}%` : "–");
  const longW = D.rate[`${same ? "welchSame" : "welchSep"}|${n}`];
  const longP = D.rate[`paired|${n}`];
  const cur = total ? results[total - 1] : null;

  // ---- the scatter: each case's loss under both models, square-root axes ----------------------------
  const SL = 46, ST = 8, SS = 246;
  const su = (loss: number) => Math.sqrt(Math.min(Math.max(loss, 0), 4)) / 2;
  const sx = (loss: number) => r1(SL + su(loss) * SS);
  const sy = (loss: number) => r1(ST + SS - su(loss) * SS);
  const dot = n <= 100 ? 2.4 : n <= 500 ? 1.7 : 1.2;
  const ticks = [0, 0.25, 1, 2, 4];

  // ---- the intervals: the last SHOW test sets, Welch above and paired below ---------------------------
  const IL = 12, IR = 288, H = HALF[n];
  const ix = (v: number) => r1(IL + ((Math.max(-H, Math.min(H, v)) + H) / (2 * H)) * (IR - IL));
  const first = Math.max(0, total - SHOW);
  const shown = results.slice(first);
  const ROW = 5.2, TOP1 = 26, TOP2 = 160;
  const bar = (key: string, y: number, mid: number, half: number, hit: boolean, isLast: boolean) => {
    const lo = mid - half, hi = mid + half;
    return (
      <g key={key}>
        <line x1={ix(lo)} x2={ix(hi)} y1={y} y2={y} stroke={hit ? AMBER : "var(--ink)"} strokeWidth={isLast ? 3 : 1.8}
          opacity={hit ? 0.95 : isLast ? 0.85 : 0.4} strokeLinecap="round" />
        {lo < -H && <path d={`M${ix(-H) + 4},${y - 3} L${ix(-H)},${y} L${ix(-H) + 4},${y + 3}`} fill="none" stroke="var(--ink)" strokeWidth={1} opacity={0.6} />}
        {hi > H && <path d={`M${ix(H) - 4},${y - 3} L${ix(H)},${y} L${ix(H) - 4},${y + 3}`} fill="none" stroke="var(--ink)" strokeWidth={1} opacity={0.6} />}
      </g>
    );
  };
  const multP = t975(n - 1);
  const xt = [-H, -H / 2, 0, H / 2, H];

  const note = cur
    ? `Latest test set: the early model ${cur.mA.toFixed(4)}, the model ${cur.mB.toFixed(4)}, ` +
      (same ? `on the same ${n.toLocaleString("en-US")} cases (correlation ${cur.r.toFixed(3)}).` : `each on its own ${n.toLocaleString("en-US")} cases.`)
    : "Drawing…";

  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: "gap in mean loss, this test set", v: cur ? minus(cur.gap.toFixed(4)) : "–", s: `true gap in the pool ${D.gap.toFixed(4)}` },
    { k: "as two samples (Welch)", v: cur ? `p ${cur.pW < 0.001 ? "" : "= "}${fmtP(cur.pW)}` : "–", s: `SE ${cur ? cur.seW.toFixed(4) : "–"}` },
    same
      ? { k: "as pairs (paired t)", v: cur ? `p ${cur.pP < 0.001 ? "" : "= "}${fmtP(cur.pP)}` : "–", s: `SE ${cur ? cur.seP.toFixed(4) : "–"}` }
      : { k: "as pairs (paired t)", v: "–", s: "needs both models on the same cases" },
    { k: `Welch found the gap`, v: `${kW.toLocaleString("en-US")} of ${total.toLocaleString("en-US")}`, s: `${pct(kW)} · long run ${(longW * 100).toFixed(1)}%` },
    same
      ? { k: `paired t found the gap`, v: `${kP.toLocaleString("en-US")} of ${total.toLocaleString("en-US")}`, s: `${pct(kP)} · long run ${(longP * 100).toFixed(1)}%` }
      : { k: `paired t found the gap`, v: "–", s: "no pairs to difference" },
  ];

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const action: React.CSSProperties = { ...chip(false), color: "var(--ink)", border: "1px solid var(--border-strong)" };
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const lab: React.CSSProperties = { fontSize: 12.5, color: "var(--muted)" };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px", minWidth: 0 };
  const cap: React.CSSProperties = { fontSize: 12, color: "var(--ink)", marginBottom: 2, lineHeight: 1.4 };

  return (
    <div data-batch={batch} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>test sets</span>
        <div role="group" aria-label="design" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => restart(n, "same")} style={chip(same)} aria-pressed={same}>both models on the same cases</button>
          <button onClick={() => restart(n, "sep")} style={chip(!same)} aria-pressed={!same}>each model on its own cases</button>
        </div>
      </div>
      <div style={row}>
        <span style={lab}>cases</span>
        <div role="group" aria-label="cases" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => restart(nn, design)} style={chip(n === nn)} aria-pressed={n === nn}>{nn.toLocaleString("en-US")}</button>
          ))}
        </div>
      </div>
      <div style={{ ...row, marginBottom: 10 }}>
        <span style={lab}>draw</span>
        {[1, 20, 100].map((c) => (
          <button key={c} onClick={() => run(c)} style={action} disabled={total >= MAX}>
            {c === 1 ? "1 test set" : `${c} test sets`}
          </button>
        ))}
        <button onClick={() => restart(n, design)} style={action}>start over</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            One dot per case{same ? "" : ", the early model's loss taken from a different case"}; square-root scales, dashed where the two losses are equal
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`scatter of ${n} pairs of losses${cur ? `, correlation ${cur.r.toFixed(2)}` : ""}`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={sx(t)} x2={sx(t)} y1={ST} y2={ST + SS} stroke="var(--border)" strokeWidth={1} />
                <line x1={SL} x2={SL + SS} y1={sy(t)} y2={sy(t)} stroke="var(--border)" strokeWidth={1} />
                <text x={sx(t)} y={ST + SS + 13} fontSize={10.5} textAnchor={t === 0 ? "start" : t === 4 ? "end" : "middle"} fill="var(--faint)" style={mono}>{t}</text>
                <text x={SL - 5} y={sy(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t}</text>
              </g>
            ))}
            <line x1={sx(0)} y1={sy(0)} x2={sx(4)} y2={sy(4)} stroke={AMBER} strokeWidth={1.2} strokeDasharray="5 3" />
            {latest && Array.from(latest.I, (iIdx, j) => (
              <circle key={j} cx={sx(D.lm[iIdx] / 1000)} cy={sy(D.le[latest.J[j]] / 1000)} r={dot} fill="var(--ink)" opacity={0.38} />
            ))}
            <text x={r1(SL + SS / 2)} y={ST + SS + 28} fontSize={10.5} textAnchor="middle" fill="var(--muted)">the model&rsquo;s loss</text>
            <text x={12} y={r1(ST + SS / 2)} fontSize={10.5} textAnchor="middle" fill="var(--muted)" transform={`rotate(-90 12 ${r1(ST + SS / 2)})`}>
              the early model&rsquo;s loss
            </text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            95% intervals for the gap (early minus model) from the last {Math.min(SHOW, total)} test sets; amber leaves 0 out
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`Welch found the gap in ${kW} of ${total} test sets${same ? `, the paired t in ${kP}` : ""}`}>
            {[TOP1, TOP2].map((top) => (
              <g key={top}>
                {xt.map((t) => (
                  <line key={t} x1={ix(t)} x2={ix(t)} y1={top - 6} y2={top + SHOW * ROW} stroke="var(--border)" strokeWidth={1} />
                ))}
                <line x1={ix(0)} x2={ix(0)} y1={top - 6} y2={top + SHOW * ROW} stroke="var(--ink)" strokeWidth={1.2} />
                <line x1={ix(D.gap)} x2={ix(D.gap)} y1={top - 6} y2={top + SHOW * ROW} stroke={AMBER} strokeWidth={1.2} strokeDasharray="4 3" />
              </g>
            ))}
            <text x={IL} y={14} fontSize={11} fill="var(--ink)">as two samples (Welch)</text>
            {shown.map((x, j) => bar(`w${first + j}`, TOP1 + j * ROW, x.gap, t975(x.dfW) * x.seW, x.pW <= 0.05, first + j === total - 1))}
            <text x={IL} y={TOP2 - 12} fontSize={11} fill="var(--ink)">as pairs (paired t)</text>
            {same
              ? shown.map((x, j) => bar(`p${first + j}`, TOP2 + j * ROW, x.gap, multP * x.seP, x.pP <= 0.05, first + j === total - 1))
              : (
                <g>
                  <rect x={r1((IL + IR) / 2 - 116)} y={TOP2 + 38} width={232} height={18} rx={4} fill="var(--surface)" />
                  <text x={r1((IL + IR) / 2)} y={TOP2 + 51} fontSize={11} textAnchor="middle" fill="var(--muted)">no pairs: each model has its own cases</text>
                </g>
              )}
            {xt.map((t, j) => (
              <text key={t} x={ix(t)} y={TOP2 + SHOW * ROW + 16} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === xt.length - 1 ? "end" : "middle"}>
                {t === 0 ? "0" : minus(t.toFixed(2))}
              </text>
            ))}
            <text x={IR} y={TOP2 + SHOW * ROW + 30} fontSize={10.5} textAnchor="end" fill="var(--muted)">dashed: the true gap</text>
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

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
