"use client";

import { useEffect, useMemo, useState } from "react";
import rd from "@/data/inference/resample.json";

// The bootstrap, made visible. A test set drawn from the world is resampled 1,000 times (cases drawn with
// replacement) and the model's accuracy, F1 and AUC are recomputed on every resample; the middle 95% of those
// is the percentile interval. The top panel puts one test set's resampled scores against the real spread of the
// score over fresh test sets, the bottom panels follow many test sets and count how often the interval misses
// the world's value, and on which side.
//
// Each stored test set is its labels in increasing order of the model's probability (base64, MSB first) and the
// number of cases below 0.5, enough for all three scores (the world's 100,000 probabilities are distinct). Test
// set i at size n is always resampled with mulberry32 seeded by seedFor(i, n), so a given set always gets the
// same interval; the sets on screen start at (batch * 337) mod 1,000 and the root's data-batch says which.
// Data and the long-run rates (2,000 test sets, 2,000 resamples each): `python scripts/inference_cases.py resample`.

type Sz = "30" | "100" | "500";
const D = rd as unknown as {
  truth: number[]; B: number; keep: number;
  your: { n: number; cut: number; bits: string };
  sets: Record<Sz, [number, string][]>;
  rate: Record<Sz, { pct: number[][]; bca: number[] }>;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const SHOW = 20;
const NAMES = ["accuracy", "F1", "AUC"];
const SIZES: Sz[] = ["30", "100", "500"];

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const seedFor = (i: number, n: number) => (Math.imul(i + 1, 0x9e3779b1) ^ (n * 31)) | 0;

function decode(bits: string, n: number): Uint8Array {
  const raw = atob(bits);
  const y = new Uint8Array(n);
  for (let j = 0; j < n; j++) y[j] = (raw.charCodeAt(j >> 3) >> (7 - (j & 7))) & 1;
  return y;
}

// accuracy, F1, AUC for case weights w on labels y sorted by score; cases at index >= cut are predicted 1
function scores(y: Uint8Array, cut: number, w: Int32Array | null): [number, number, number] {
  let tot = 0, right = 0, tp = 0, fp = 0, fn = 0, negBelow = 0, pos = 0, pairs = 0;
  for (let i = 0; i < y.length; i++) {
    const wi = w ? w[i] : 1;
    if (!wi) continue;
    tot += wi;
    const pr = i >= cut, yi = y[i] === 1;
    if (pr === yi) right += wi;
    if (pr && yi) tp += wi; else if (pr) fp += wi; else if (yi) fn += wi;
    if (yi) { pairs += wi * negBelow; pos += wi; } else negBelow += wi;
  }
  const d = 2 * tp + fp + fn;
  return [right / tot, d ? (2 * tp) / d : NaN, pos && negBelow ? pairs / (pos * negBelow) : NaN];
}

function quantile(s: number[], q: number) {        // numpy's default (linear) on a sorted array
  const h = (s.length - 1) * q, f = Math.floor(h);
  return f + 1 < s.length ? s[f] + (h - f) * (s[f + 1] - s[f]) : s[f];
}

type Boot = { pt: number[]; lo: number[]; hi: number[]; reps: number[][] };
function bootstrap(y: Uint8Array, cut: number, seed: number, keepReps: boolean): Boot {
  const n = y.length, rand = mulberry32(seed), w = new Int32Array(n);
  const reps: number[][] = [[], [], []];
  for (let b = 0; b < D.B; b++) {
    w.fill(0);
    for (let j = 0; j < n; j++) w[Math.floor(rand() * n)]++;
    const s = scores(y, cut, w);
    for (let k = 0; k < 3; k++) if (Number.isFinite(s[k])) reps[k].push(s[k]);
  }
  const lo: number[] = [], hi: number[] = [];
  for (let k = 0; k < 3; k++) {
    const s = [...reps[k]].sort((a, b) => a - b);
    lo.push(quantile(s, 0.025));
    hi.push(quantile(s, 0.975));
  }
  return { pt: scores(y, cut, null), lo, hi, reps: keepReps ? reps : [] };
}

const big = (v: number) => v.toLocaleString("en-US");
const pct1 = (v: number) => (v * 100).toFixed(1);
const f3 = (v: number) => v.toFixed(3);

const cache = new Map<string, Boot>();
function bootFor(n: Sz, i: number): Boot {
  const key = `${n}|${i}`;
  let b = cache.get(key);
  if (!b) {
    const [cut, bits] = D.sets[n][i];
    b = bootstrap(decode(bits, +n), cut, seedFor(i, +n), false);
    cache.set(key, b);
  }
  return b;
}

export default function ResampleLab() {
  const [metric, setMetric] = useState(2);
  const [size, setSize] = useState<Sz>("500");
  const [batch, setBatch] = useState(0);
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => { setReady(true); }, []);

  const start = (batch * 337) % D.keep;
  const ids: number[] = [];
  for (let i = 0; i < count; i++) ids.push((start + i) % D.keep);
  const boots = ids.map((i) => bootFor(size, i));
  const total = boots.length;
  const T = D.truth;
  const miss = [0, 1, 2].map((k) => {
    let below = 0, above = 0;
    for (const b of boots) { if (T[k] < b.lo[k]) below++; else if (T[k] > b.hi[k]) above++; }
    return { below, above };
  });

  // the true spread of each score over test sets of this size, from the 1,000 stored sets
  const spread = useMemo(() => {
    const pts: number[][] = [[], [], []];
    for (const [cut, bits] of D.sets[size]) {
      const s = scores(decode(bits, +size), cut, null);
      for (let k = 0; k < 3; k++) if (Number.isFinite(s[k])) pts[k].push(s[k]);
    }
    return pts;
  }, [size]);

  // the panel's test set: the latest drawn, or your own before any are drawn
  const latestId = total ? ids[total - 1] : -1;
  const shown = useMemo(() => {
    if (!ready) return null;
    if (latestId < 0) return bootstrap(decode(D.your.bits, D.your.n), D.your.cut, 18, true);
    const [cut, bits] = D.sets[size][latestId];
    return bootstrap(decode(bits, +size), cut, seedFor(latestId, +size), true);
  }, [ready, latestId, size]);

  const restart = (n: Sz) => { setBatch(batch + 1); setSize(n); setCount(0); };
  const more = (k: number) => setCount(Math.min(D.keep, count + k));

  // ---- top: histogram of the resampled scores against the real spread ----------------------------------------
  const sd = (a: number[]) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  const sdk = sd(spread[metric]);
  const lo0 = Math.max(0, T[metric] - 4.2 * sdk), hi0 = Math.min(1, T[metric] + 4.2 * sdk);
  const NB = 42, bw = (hi0 - lo0) / NB;
  const binOf = (v: number) => Math.min(NB - 1, Math.max(0, Math.floor((v - lo0) / bw)));
  const hist = (a: number[]) => { const h = new Array(NB).fill(0); for (const v of a) h[binOf(v)]++; return h.map((c) => c / a.length); };
  const hb = shown ? hist(shown.reps[metric]) : new Array(NB).fill(0);
  const hs = hist(spread[metric]);
  const ymax = Math.max(0.02, ...hb, ...hs) * 1.08;
  const HL = 12, HR = 588, HT = 18, HB = 150;
  const hx = (v: number) => r1(HL + ((v - lo0) / (hi0 - lo0)) * (HR - HL));
  const hy = (p: number) => r1(HB - (p / ymax) * (HB - HT));
  const step = hs.map((p, j) => `${j ? "L" : "M"}${hx(lo0 + j * bw)},${hy(p)} L${hx(lo0 + (j + 1) * bw)},${hy(p)}`).join(" ");
  const shownMiss = shown ? (T[metric] < shown.lo[metric] || T[metric] > shown.hi[metric]) : false;
  const nTicks = 5;
  const hticks = Array.from({ length: nTicks }, (_, j) => lo0 + ((j + 0.5) / nTicks) * (hi0 - lo0));

  // ---- bottom left: the latest intervals ----------------------------------------------------------------------
  const SL = 12, SR = 290, ST = 14, SB = 228;
  const sx = (v: number) => r1(SL + ((Math.min(hi0, Math.max(lo0, v)) - lo0) / (hi0 - lo0)) * (SR - SL));
  const recent = boots.slice(-SHOW).reverse();
  const rowH = (SB - ST - 8) / SHOW;

  // ---- bottom right: misses on each side ----------------------------------------------------------------------
  const PL = 12, PR = 290, XM = 0.15;
  const bx = (v: number) => r1(PL + (Math.min(v, XM) / XM) * (PR - PL));
  const LR = D.rate[size].pct;

  const label = latestId < 0 ? `your ${D.your.n}-case test set` : `test set ${big(total)} (${size} cases)`;
  const note = !shown ? "Resampling…" :
    `${label[0].toUpperCase()}${label.slice(1)}: ${NAMES[metric]} ${f3(shown.pt[metric])}; the middle 95% of its ${big(D.B)} resamples runs ` +
    `${f3(shown.lo[metric])} to ${f3(shown.hi[metric])}; the world's ${NAMES[metric]} is ${f3(T[metric])}` +
    (shownMiss ? ", outside the interval." : ", inside.") +
    (latestId < 0 ? " The outline is the score's real spread over fresh test sets of 500 cases." : "");

  type Tile = { k: string; v: string; s: string };
  const cov = total - miss[metric].below - miss[metric].above;
  const tiles: Tile[] = [
    { k: "test sets drawn", v: `${big(total)}`, s: `${size} cases each, ${big(D.B)} resamples` },
    { k: `${NAMES[metric]}: interval covers`, v: `${big(cov)} of ${big(total)}`, s: `${total ? pct1(cov / total) : "–"}% · long run ${pct1(LR[metric][0])}%` },
    { k: "missed: interval too high", v: `${big(miss[metric].below)}`, s: `${total ? pct1(miss[metric].below / total) : "–"}% · long run ${pct1(LR[metric][1])}%` },
    { k: "missed: interval too low", v: `${big(miss[metric].above)}`, s: `${total ? pct1(miss[metric].above / total) : "–"}% · long run ${pct1(LR[metric][2])}%` },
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
        <span style={lab}>score</span>
        <div role="group" aria-label="score" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {NAMES.map((nm, k) => (
            <button key={nm} onClick={() => setMetric(k)} style={chip(metric === k)} aria-pressed={metric === k}>{nm}</button>
          ))}
        </div>
        <span style={lab}>test sets of</span>
        <div role="group" aria-label="test-set size" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {SIZES.map((n) => (
            <button key={n} onClick={() => restart(n)} style={chip(size === n)} aria-pressed={size === n}>{n} cases</button>
          ))}
        </div>
      </div>
      <div style={{ ...row, marginBottom: 10 }}>
        <span style={lab}>draw</span>
        {[1, 20, 100].map((k) => (
          <button key={k} onClick={() => more(k)} style={action} disabled={total >= D.keep}>
            {k === 1 ? "1 test set" : `${k} test sets`}
          </button>
        ))}
        <button onClick={() => restart(size)} style={action}>start over</button>
      </div>

      <figure style={{ ...panel, marginBottom: 10 }}>
        <figcaption style={cap}>
          Bars: the {NAMES[metric]} of {big(D.B)} resamples of {label}. Outline: the real spread of the {NAMES[metric]} over fresh
          test sets of {latestId < 0 ? D.your.n : size} cases
        </figcaption>
        <svg viewBox="0 0 600 202" role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={shown ? `${NAMES[metric]} ${f3(shown.pt[metric])}, percentile interval ${f3(shown.lo[metric])} to ${f3(shown.hi[metric])}, world value ${f3(T[metric])}` : "resampling"}>
          <defs>
            <clipPath id="rsl-hist"><rect x={HL} y={HT - 6} width={HR - HL} height={HB - HT + 6} /></clipPath>
          </defs>
          <g clipPath="url(#rsl-hist)">
            {hb.map((p, j) => p > 0 && (
              <rect key={j} x={hx(lo0 + j * bw) + 0.5} y={hy(p)} width={Math.max(0.5, r1(hx(lo0 + (j + 1) * bw) - hx(lo0 + j * bw) - 1))}
                height={r1(HB - hy(p))} fill="var(--ink)" fillOpacity={0.26} />
            ))}
            <path d={step} fill="none" stroke="var(--ink)" strokeWidth={1.4} />
            {shown && <line x1={hx(shown.pt[metric])} x2={hx(shown.pt[metric])} y1={HT - 4} y2={HB} stroke="var(--ink)" strokeWidth={1.6} />}
            <line x1={hx(T[metric])} x2={hx(T[metric])} y1={HT - 4} y2={HB} stroke={AMBER} strokeWidth={2} strokeDasharray="4 3" />
          </g>
          <line x1={HL} x2={HR} y1={HB} y2={HB} stroke="var(--ink)" strokeWidth={1} />
          {shown && (
            <g>
              <line x1={hx(Math.max(lo0, shown.lo[metric]))} x2={hx(Math.min(hi0, shown.hi[metric]))} y1={HB + 9} y2={HB + 9}
                stroke={shownMiss ? AMBER : "var(--ink)"} strokeWidth={3} />
              {[shown.lo[metric], shown.hi[metric]].map((v, j) => v >= lo0 && v <= hi0 && (
                <line key={j} x1={hx(v)} x2={hx(v)} y1={HB + 4} y2={HB + 14} stroke={shownMiss ? AMBER : "var(--ink)"} strokeWidth={1.5} />
              ))}
            </g>
          )}
          {hticks.map((v) => (
            <text key={v} x={hx(v)} y={HB + 28} fontSize={11} fill="var(--faint)" textAnchor="middle" style={mono}>{v.toFixed(3)}</text>
          ))}
          <line x1={HL} x2={HL + 14} y1={HB + 41} y2={HB + 41} stroke={AMBER} strokeWidth={2} strokeDasharray="4 3" />
          <text x={HL + 19} y={HB + 44.5} fontSize={11} fill="var(--muted)">the world&apos;s value</text>
          <line x1={HL + 140} x2={HL + 154} y1={HB + 41} y2={HB + 41} stroke="var(--ink)" strokeWidth={1.6} />
          <text x={HL + 159} y={HB + 44.5} fontSize={11} fill="var(--muted)">this test set&apos;s</text>
          <line x1={HL + 276} x2={HL + 296} y1={HB + 41} y2={HB + 41} stroke={shownMiss ? AMBER : "var(--ink)"} strokeWidth={3} />
          <text x={HL + 301} y={HB + 44.5} fontSize={11} fill="var(--muted)">95% percentile interval</text>
        </svg>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            Intervals for the {NAMES[metric]} from the latest {Math.min(SHOW, total)} test sets, newest on top; amber: misses the world&apos;s value
          </figcaption>
          <svg viewBox="0 0 300 276" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`latest intervals; ${big(cov)} of ${big(total)} cover the world's ${NAMES[metric]}`}>
            {hticks.map((v) => <line key={v} x1={sx(v)} x2={sx(v)} y1={ST} y2={SB} stroke="var(--border)" strokeWidth={1} />)}
            <line x1={sx(T[metric])} x2={sx(T[metric])} y1={ST} y2={SB} stroke={AMBER} strokeWidth={1.5} strokeDasharray="4 3" />
            {recent.map((b, j) => {
              const m = T[metric] < b.lo[metric] || T[metric] > b.hi[metric];
              const y = r1(ST + 6 + j * rowH);
              return (
                <g key={j}>
                  <line x1={sx(b.lo[metric])} x2={sx(b.hi[metric])} y1={y} y2={y} stroke={m ? AMBER : "var(--ink)"}
                    strokeOpacity={m ? 0.95 : j === 0 ? 0.8 : 0.4} strokeWidth={j === 0 ? 2.2 : 1.6} />
                  <circle cx={sx(b.pt[metric])} cy={y} r={1.6} fill={m ? AMBER : "var(--ink)"} fillOpacity={m ? 1 : 0.7} />
                </g>
              );
            })}
            {!total && <text x={r1((SL + SR) / 2)} y={r1((ST + SB) / 2)} fontSize={11} textAnchor="middle" fill="var(--muted)">draw test sets to fill this</text>}
            <line x1={SL} x2={SR} y1={SB} y2={SB} stroke="var(--ink)" strokeWidth={1} />
            {[hticks[0], hticks[2], hticks[4]].map((v) => (
              <text key={v} x={sx(v)} y={SB + 13} fontSize={10.5} fill="var(--faint)" textAnchor="middle" style={mono}>{v.toFixed(3)}</text>
            ))}
            <text x={r1((SL + SR) / 2)} y={SB + 27} fontSize={10.5} textAnchor="middle" fill="var(--muted)">{NAMES[metric]}</text>
            <line x1={SL} x2={SL + 12} y1={SB + 40} y2={SB + 40} stroke={AMBER} strokeWidth={1.5} strokeDasharray="4 3" />
            <text x={SL + 16} y={SB + 43.5} fontSize={10.5} fill="var(--muted)">the world&apos;s value, {f3(T[metric])}</text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            How often the interval misses, on each side: yours (bars) and over 2,000 test sets (black ticks); a fair interval misses 2.5% each way
          </figcaption>
          <svg viewBox="0 0 300 276" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={[0, 1, 2].map((k) => `${NAMES[k]}: too high ${total ? pct1(miss[k].below / total) : 0}%, too low ${total ? pct1(miss[k].above / total) : 0}%`).join("; ")}>
            {[0, 0.05, 0.1, 0.15].map((v) => <line key={v} x1={bx(v)} x2={bx(v)} y1={14} y2={214} stroke="var(--border)" strokeWidth={1} />)}
            <line x1={bx(0.025)} x2={bx(0.025)} y1={14} y2={214} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" />
            {[0, 1, 2].map((k) => {
              const y0 = 20 + k * 66;
              return (
                <g key={k}>
                  <text x={PL} y={y0 + 4} fontSize={10.5} fill={k === metric ? "var(--ink)" : "var(--muted)"} fontWeight={k === metric ? 600 : 400}>{NAMES[k]}</text>
                  {(["below", "above"] as const).map((side, j) => {
                    const v = total ? miss[k][side] / total : 0;
                    const lr = LR[k][j + 1];
                    const y = y0 + 10 + j * 24;
                    return (
                      <g key={side}>
                        <rect x={PL} y={y} width={Math.max(0, bx(v) - PL)} height={12} fill={AMBER} fillOpacity={j === 0 ? 0.9 : 0.5} rx={2} />
                        <rect x={PL} y={y} width={PR - PL} height={12} fill="none" stroke="var(--border-strong)" strokeWidth={1} rx={2} />
                        <line x1={bx(lr)} x2={bx(lr)} y1={y - 3} y2={y + 15} stroke="var(--ink)" strokeWidth={2} />
                        <text x={PR} y={y - 2} fontSize={10} textAnchor="end" fill="var(--muted)">
                          {j === 0 ? "too high" : "too low"} <tspan style={mono} fill="var(--ink)">{total ? `${pct1(v)}%` : "–"}</tspan>
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
            <line x1={PL} x2={PR} y1={214} y2={214} stroke="var(--ink)" strokeWidth={1} />
            {[0, 0.05, 0.1, 0.15].map((v, j) => (
              <text key={v} x={bx(v)} y={227} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === 3 ? "end" : "middle"}>{`${Math.round(v * 100)}%`}</text>
            ))}
            <text x={r1((PL + PR) / 2)} y={241} fontSize={10.5} textAnchor="middle" fill="var(--muted)">share of test sets missed</text>
            <line x1={PL} x2={PL + 12} y1={254} y2={254} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" />
            <text x={PL + 16} y={257.5} fontSize={10.5} fill="var(--muted)">2.5%: a fair interval&apos;s share each way</text>
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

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
