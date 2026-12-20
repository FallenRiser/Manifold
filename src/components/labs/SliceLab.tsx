"use client";

import { useEffect, useMemo, useState } from "react";
import sd from "@/data/inference/slices.json";

// Do the model's errors depend on a feature? A test set is sliced at the world's quantiles of one feature (2, 5,
// 10 or 20 slices) and Pearson's X2 tests the k x 2 table of right and wrong for independence, on k - 1 degrees of
// freedom. A test set is n cases drawn with replacement from the whole world; the lab needs only the world's
// counts of right and wrong cases in each twentieth of the feature (40 cells), so every test set is drawn at that
// resolution and changing the number of slices re-slices the same cases.
//
// Test set i is drawn from mulberry32 seeded by (i, feature, n, batch), so a Python port reproduces every one.
// Data: `python scripts/inference_cases.py chitests` (the 40 counts per feature, and each setting's long-run
// rejection rate, mean X2 and 99th percentile over 20,000 test sets, which the tallies converge to).

const D = sd as unknown as {
  N: number; feats: number[]; ks: number[]; ns: number[]; reps: number;
  cells: Record<string, number[]>; rate: Record<string, number>; mean: Record<string, number>; q99: Record<string, number>;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const MAX = 2000;
const YMAX = 0.5;
const HBINS = 40;

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const seedFor = (i: number, f: number, n: number, batch: number) =>
  (Math.imul(i + 1 + batch * 100003, 0x9e3779b1) ^ (n * 31 + f * 7)) | 0;

// cumulative counts of the 40 cells (twentieth, then right/wrong), so a random case index lands in its cell
const CUM: Record<string, Int32Array> = {};
for (const f of D.feats) {
  const c = D.cells[String(f)];
  const cum = new Int32Array(40);
  let s = 0;
  for (let j = 0; j < 40; j++) { s += c[j]; cum[j] = s; }
  CUM[String(f)] = cum;
}

function draw(i: number, f: number, n: number, batch: number) {
  const rand = mulberry32(seedFor(i, f, n, batch));
  const cum = CUM[String(f)];
  const out = new Int32Array(40);
  for (let j = 0; j < n; j++) {
    const idx = Math.floor(rand() * D.N);
    let c = 0;
    while (cum[c] <= idx) c++;
    out[c]++;
  }
  return out;
}

// ---- the chi-squared tail, through the regularised incomplete gamma function -----------------------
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
// Q(a, x) = Γ(a, x)/Γ(a): a series below a + 1, a continued fraction (modified Lentz) above
function gammaQ(a: number, x: number) {
  if (x <= 0) return 1;
  const front = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) {
    let ap = a, del = 1 / a, sum = del;
    for (let k = 0; k < 2000; k++) {
      ap += 1; del *= x / ap; sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-16) break;
    }
    return 1 - sum * front;
  }
  const TINY = 1e-300;
  let b = x + 1 - a, c = 1 / TINY, d = 1 / b, h = d;
  for (let k = 1; k < 2000; k++) {
    const an = -k * (k - a);
    b += 2;
    d = an * d + b; if (Math.abs(d) < TINY) d = TINY;
    c = b + an / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return front * h;
}
const chiSf = (x: number, df: number) => (df <= 0 ? 1 : gammaQ(df / 2, x / 2));
const chiPdf = (x: number, df: number) =>
  x <= 0 ? 0 : Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - (df / 2) * Math.LN2 - lgamma(df / 2));
function chi95(df: number) {
  let lo = 0, hi = df + 12 * Math.sqrt(2 * df) + 20;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (chiSf(mid, df) > 0.05) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

type Result = { X2: number; df: number; p: number; minE: number; errs: number; rates: number[]; parts: number[]; sizes: number[] };

// Pearson's X2 for independence on the k x 2 table of slices by right/wrong; empty slices are dropped
function analyse(cells: Int32Array, k: number): Result {
  const w = 20 / k;
  const right = new Array(k).fill(0), wrong = new Array(k).fill(0);
  for (let t = 0; t < 20; t++) { right[Math.floor(t / w)] += cells[2 * t]; wrong[Math.floor(t / w)] += cells[2 * t + 1]; }
  const sizes = right.map((r, j) => r + wrong[j]);
  const n = sizes.reduce((a, b) => a + b, 0);
  const errs = wrong.reduce((a, b) => a + b, 0);
  const e = errs / n;
  let X2 = 0, minE = Infinity, rows = 0;
  const parts: number[] = [];
  for (let j = 0; j < k; j++) {
    let part = 0;
    if (sizes[j] > 0) {
      rows++;
      for (const [o, ex] of [[wrong[j], sizes[j] * e], [right[j], sizes[j] * (1 - e)]]) {
        if (ex > 0) { part += (o - ex) ** 2 / ex; minE = Math.min(minE, ex); }
      }
    }
    parts.push(part);
    X2 += part;
  }
  const cols = (errs > 0 ? 1 : 0) + (errs < n ? 1 : 0);
  const df = (rows - 1) * (cols - 1);
  return { X2, df, p: chiSf(X2, df), minE, errs, rates: sizes.map((s, j) => (s ? wrong[j] / s : 0)), parts, sizes };
}

// a round upper limit for the X2 axis, and its ticks
function axisFor(top: number) {
  for (const step of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500]) {
    if (top / step <= 6) { const hi = Math.ceil(top / step) * step; return { hi, step }; }
  }
  return { hi: Math.ceil(top / 1000) * 1000, step: 1000 };
}

const fmtP = (p: number) => (p < 0.001 ? "< 0.001" : p.toFixed(3));
const big = (v: number) => v.toLocaleString("en-US");

export default function SliceLab() {
  const [f, setF] = useState(0);
  const [k, setK] = useState(5);
  const [n, setN] = useState(500);
  const [batch, setBatch] = useState(0);
  const [tables, setTables] = useState<Int32Array[]>([]);

  const run = (count: number, from: Int32Array[] = tables, ff = f, nn = n, bb = batch) => {
    const out = from.slice();
    const stop = Math.min(MAX, out.length + count);
    for (let i = out.length; i < stop; i++) out.push(draw(i, ff, nn, bb));
    setTables(out);
  };
  useEffect(() => { run(20, [], 0, 500, 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (ff: number, nn: number) => {
    const b = batch + 1;
    setBatch(b); setF(ff); setN(nn);
    run(20, [], ff, nn, b);
  };

  const results = useMemo(() => tables.map((t) => analyse(t, k)), [tables, k]);
  const total = results.length;
  const cur = total ? results[total - 1] : null;
  const df = k - 1;
  const cut = useMemo(() => chi95(df), [df]);
  const key = `${f}|${k}|${n}`;
  const hits = results.filter((r) => r.p <= 0.05).length;
  const meanX2 = total ? results.reduce((a, r) => a + r.X2, 0) / total : 0;

  // the world's own error rate in each slice
  const world = useMemo(() => {
    const c = D.cells[String(f)], w = 20 / k;
    const rw = new Array(k).fill(0), sz = new Array(k).fill(0);
    for (let t = 0; t < 20; t++) { sz[Math.floor(t / w)] += c[2 * t] + c[2 * t + 1]; rw[Math.floor(t / w)] += c[2 * t + 1]; }
    return rw.map((v, j) => v / sz[j]);
  }, [f, k]);

  // ---- left: the error rate in each slice of the latest test set ------------------------------------
  const PL = 34, PR = 292, PT = 14, BASE = 186;
  const slot = (PR - PL) / k;
  const bx = (j: number) => r1(PL + j * slot + slot * 0.14);
  const bw = r1(slot * 0.72);
  const ry = (v: number) => r1(BASE - (Math.min(v, YMAX) / YMAX) * (BASE - PT));
  const yt = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
  const SY0 = 236, SY1 = 280;
  const partTop = cur ? Math.max(4, ...cur.parts) : 4;
  const sy = (v: number) => r1(SY1 - (v / partTop) * (SY1 - SY0));

  // ---- right: X2 over every test set drawn, against the chi-squared on k - 1 df ---------------------
  const { hi: XH, step: XS } = axisFor(Math.max(chi95(df) * 1.6, D.q99[key] ?? 0, df + 6 * Math.sqrt(2 * df)));
  const HL = 12, HR = 288, HT = 34, HB = 250;
  const hx = (v: number) => r1(HL + (Math.min(Math.max(v, 0), XH) / XH) * (HR - HL));
  const hbw = XH / HBINS;
  const counts = new Array(HBINS).fill(0);
  let beyond = 0;
  for (const r of results) {
    if (r.X2 >= XH) beyond++;
    else counts[Math.floor(r.X2 / hbw)]++;
  }
  const dens = counts.map((c) => (total ? c / (total * hbw) : 0));
  const curve: [number, number][] = [];
  for (let j = 0; j <= 160; j++) {
    const x = (j / 160) * XH;
    curve.push([x, chiPdf(Math.max(x, df === 1 ? hbw / 2 : 1e-9), df)]);   // on 1 df the density is infinite at 0
  }
  const yTop = Math.max(...dens, ...curve.map((c) => c[1])) * 1.08 || 1;
  const hy = (d: number) => r1(HB - (Math.min(d, yTop) / yTop) * (HB - HT));
  const path = curve.map(([x, d], j) => `${j ? "L" : "M"}${hx(x)},${hy(d)}`).join(" ");
  const xticks: number[] = [];
  for (let v = 0; v <= XH + 1e-9; v += XS) xticks.push(v);
  const cutRight = hx(cut) > HR - 70;

  const note = cur
    ? `Latest test set: ${big(n)} cases, ${cur.errs} wrong (${((cur.errs / n) * 100).toFixed(1)}%); its ${k} slices hold ` +
      `${Math.min(...cur.sizes)} to ${Math.max(...cur.sizes)} cases each.`
    : "Drawing…";

  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: "this test set", v: cur ? `X² = ${cur.X2.toFixed(2)}` : "–", s: cur ? `${cur.df} df · p ${cur.p < 0.001 ? "" : "= "}${fmtP(cur.p)}` : "–" },
    { k: "smallest expected count", v: cur && isFinite(cur.minE) ? cur.minE.toFixed(1) : "–", s: "in this test set's table" },
    { k: "rejected at 0.05", v: `${big(hits)} of ${big(total)}`, s: `${total ? ((hits / total) * 100).toFixed(1) : "–"}% · long run ${(D.rate[key] * 100).toFixed(1)}%` },
    { k: "average X²", v: total ? meanX2.toFixed(2) : "–", s: `${df} df · long run ${D.mean[key].toFixed(2)}` },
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
        <span style={lab}>slice by</span>
        <div role="group" aria-label="feature" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.feats.map((ff) => (
            <button key={ff} onClick={() => restart(ff, n)} style={chip(f === ff)} aria-pressed={f === ff}>feature {ff}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>slices</span>
        <div role="group" aria-label="slices" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ks.map((kk) => (
            <button key={kk} onClick={() => setK(kk)} style={chip(k === kk)} aria-pressed={k === kk}>{kk}</button>
          ))}
        </div>
        <span style={lab}>cases</span>
        <div role="group" aria-label="cases" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => restart(f, nn)} style={chip(n === nn)} aria-pressed={n === nn}>{big(nn)}</button>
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
        <button onClick={() => restart(f, n)} style={action}>start over</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            Error rate in each slice of the latest test set, feature {f} from low to high; dashed: its overall rate, amber
            ticks: the world&rsquo;s
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={cur ? `error rates in ${k} slices; X squared ${cur.X2.toFixed(2)}` : "error rates by slice"}>
            {yt.map((t) => (
              <g key={t}>
                <line x1={PL} x2={PR} y1={ry(t)} y2={ry(t)} stroke="var(--border)" strokeWidth={1} />
                <text x={PL - 5} y={ry(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t.toFixed(1)}</text>
              </g>
            ))}
            {cur && cur.rates.map((v, j) => (
              <g key={j}>
                <rect x={bx(j)} y={ry(v)} width={bw} height={r1(BASE - ry(v))} fill="var(--ink)" opacity={0.34} />
                {v > YMAX && <path d={`M${r1(bx(j) + bw / 2 - 4)},${PT + 5} L${r1(bx(j) + bw / 2)},${PT} L${r1(bx(j) + bw / 2 + 4)},${PT + 5}`} fill="none" stroke="var(--ink)" strokeWidth={1} />}
              </g>
            ))}
            {world.map((v, j) => (
              <line key={j} x1={r1(bx(j) - 1)} x2={r1(bx(j) + bw + 1)} y1={ry(v)} y2={ry(v)} stroke={AMBER} strokeWidth={2.4} />
            ))}
            {cur && <line x1={PL} x2={PR} y1={ry(cur.errs / n)} y2={ry(cur.errs / n)} stroke="var(--ink)" strokeWidth={1.2} strokeDasharray="5 3" />}
            <line x1={PL} x2={PR} y1={BASE} y2={BASE} stroke="var(--ink)" strokeWidth={1} />
            <text x={PL} y={BASE + 14} fontSize={10.5} fill="var(--muted)">low</text>
            <text x={PR} y={BASE + 14} fontSize={10.5} textAnchor="end" fill="var(--muted)">high</text>
            <text x={r1((PL + PR) / 2)} y={BASE + 14} fontSize={10.5} textAnchor="middle" fill="var(--muted)">feature {f}</text>
            <text x={PL} y={SY0 - 10} fontSize={10.5} fill="var(--ink)">each slice&rsquo;s part of X²</text>
            <line x1={PL} x2={PR} y1={SY1} y2={SY1} stroke="var(--ink)" strokeWidth={1} />
            {cur && cur.parts.map((v, j) => (
              <rect key={j} x={bx(j)} y={sy(v)} width={bw} height={r1(SY1 - sy(v))} fill={AMBER} opacity={0.85} />
            ))}
            <text x={PR} y={SY0 - 10} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>top {partTop.toFixed(1)}</text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            X² of all {big(total)} test sets drawn, against the chi-squared on {df} df; amber: beyond the 5% cut-off
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`${hits} of ${total} test sets beyond the 5% cut-off of ${cut.toFixed(2)}`}>
            {xticks.map((t) => (
              <line key={t} x1={hx(t)} x2={hx(t)} y1={HT} y2={HB} stroke="var(--border)" strokeWidth={1} />
            ))}
            {dens.map((d, j) => d > 0 && (
              <rect key={j} x={hx(j * hbw)} y={hy(d)} width={Math.max(0.6, r1(hx((j + 1) * hbw) - hx(j * hbw) - 0.6))} height={r1(HB - hy(d))}
                fill={(j + 0.5) * hbw >= cut ? AMBER : "var(--ink)"} opacity={(j + 0.5) * hbw >= cut ? 0.85 : 0.3} />
            ))}
            <path d={path} fill="none" stroke="var(--ink)" strokeWidth={1.6} />
            <line x1={hx(cut)} x2={hx(cut)} y1={HT - 8} y2={HB} stroke={AMBER} strokeWidth={1.4} strokeDasharray="4 3" />
            <text x={cutRight ? r1(hx(cut) - 4) : r1(hx(cut) + 4)} y={HT - 12} fontSize={10.5} textAnchor={cutRight ? "end" : "start"} fill="var(--ink)">
              5% cut-off {cut.toFixed(2)}
            </text>
            {cur && (
              <path d={`M${hx(cur.X2)},${HB + 2} L${r1(hx(cur.X2) - 5)},${HB + 10} L${r1(hx(cur.X2) + 5)},${HB + 10} Z`} fill={AMBER} />
            )}
            <line x1={HL} x2={HR} y1={HB} y2={HB} stroke="var(--ink)" strokeWidth={1} />
            {xticks.map((t, j) => (
              <text key={t} x={hx(t)} y={HB + 24} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === xticks.length - 1 ? "end" : "middle"}>{t}</text>
            ))}
            <text x={HL} y={HB + 40} fontSize={10.5} fill="var(--muted)">triangle: the latest test set</text>
            {beyond > 0 && <text x={HR} y={HB + 40} fontSize={10.5} textAnchor="end" fill="var(--muted)">{beyond} beyond {XH} →</text>}
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

      {/* four tiles in a row, two pairs when narrower, one column on a phone: each flex-basis is negative (so
          the items share a row) above its threshold and huge (so each takes a row) below it */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {[tiles.slice(0, 2), tiles.slice(2)].map((pair, i) => (
          <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: 8, flex: "1 1 calc((40em - 100%) * 999)" }}>
            {pair.map((t) => (
              <div key={t.k} style={{ ...tile, flex: "1 1 calc((19em - 100%) * 999)" }}>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.k}</div>
                <div style={{ ...mono, fontSize: 16, color: "var(--ink)" }}>{t.v}</div>
                <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
