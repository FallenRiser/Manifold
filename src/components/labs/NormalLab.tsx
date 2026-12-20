"use client";

import { useState } from "react";
import nd from "@/data/inference/normal.json";

// The standard normal laid against two statistics of a test set, at five test-set sizes, all on the
// z scale, z = (x − mean) / sd. The score K is exact (hypergeometric, n cases drawn from the world
// without replacement). The mean loss is 20,000 simulated test sets of n independent cases, the very
// ones the page's CLT cell draws. Ask "P(X ≤ x)" and compare the true share with Φ(z), or ask for the
// middle 95% and see how much really falls beyond ±1.96.
//
// Data: `python scripts/inference_cases.py normal`.

type ScoreN = { mu: number; sd: number; k0: number; pmf: number[]; F: number[]; Fbelow: number };
type LossN = { se: number; cum: number[]; below: number; above: number; q: number[]; over: number };
const D = nd as unknown as {
  sizes: number[];
  z: [number, number, number];
  reps: number;
  score: Record<string, ScoreN>;
  loss: { mu: number; sigma: number; by_n: Record<string, LossN> };
  obs: number;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt4 = (v: number) => v.toFixed(4);
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const minus = (s: string) => s.replace(/^-/, "−");
const signed = (v: number, d: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(d)}`;

// Φ, the standard normal CDF, to double precision (Hart 1968, in the form given by West 2005).
function Phi(x: number) {
  const a = Math.abs(x);
  let c = 0;
  if (a <= 37) {
    const e = Math.exp((-a * a) / 2);
    if (a < 7.07106781186547) {
      let b = 3.52624965998911e-2 * a + 0.700383064443688;
      b = b * a + 6.37396220353165;
      b = b * a + 33.912866078383;
      b = b * a + 112.079291497871;
      b = b * a + 221.213596169931;
      b = b * a + 220.206867912376;
      c = e * b;
      b = 8.83883476483184e-2 * a + 1.75566716318264;
      b = b * a + 16.064177579207;
      b = b * a + 86.7807322029461;
      b = b * a + 296.564248779674;
      b = b * a + 637.333633378831;
      b = b * a + 793.826512519948;
      b = b * a + 440.413735824752;
      c /= b;
    } else {
      let b = a + 0.65;
      b = a + 4 / b;
      b = a + 3 / b;
      b = a + 2 / b;
      b = a + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}
const phi = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);

type Stat = "score" | "loss";
type Question = "le" | "middle";

const [Z0, Z1, ZS] = D.z;
const NZ = Math.round((Z1 - Z0) / ZS);            // grid points 0..NZ
const zAt = (i: number) => Z0 + i * ZS;
const C = 1.96;

const PW = 600, L = 24, R = 14, H = 262;
const T = 38, BASE = H - 46;

export default function NormalLab() {
  const [stat, setStat] = useState<Stat>("score");
  const [n, setN] = useState(500);
  const [q, setQ] = useState<Question>("le");
  const [k, setK] = useState(D.obs);
  const [iz, setIz] = useState(Math.round((-1 - Z0) / ZS));

  const S = D.score[String(n)];
  const LN = D.loss.by_n[String(n)];
  const isK = stat === "score";
  const k1 = S.k0 + S.F.length - 1;
  const FK = (kk: number) => (kk < S.k0 ? (kk === S.k0 - 1 ? S.Fbelow : 0) : kk > k1 ? 1 : S.F[kk - S.k0]);
  const lossMean = D.loss.mu;
  const xOfZ = (z: number) => (isK ? S.mu + z * S.sd : lossMean + z * LN.se);

  // keep the reader's place, in z, when the statistic or the size changes
  const zNow = isK ? (k - S.mu) / S.sd : zAt(iz);
  const toScore = (nn: number, z: number) => {
    const s = D.score[String(nn)];
    return Math.min(s.k0 + s.F.length - 1, Math.max(s.k0, Math.round(s.mu + z * s.sd)));
  };
  const toGrid = (z: number) => Math.min(NZ, Math.max(0, Math.round((z - Z0) / ZS)));
  const pickN = (nn: number) => {
    if (isK) setK(toScore(nn, zNow));
    setN(nn);
  };
  const pickStat = (s: Stat) => {
    if (s === stat) return;
    if (s === "score") setK(toScore(n, zNow));
    else setIz(toGrid(zNow));
    setStat(s);
  };

  const px = (z: number) => r1(L + ((Math.min(Math.max(z, Z0), Z1) - Z0) / (Z1 - Z0)) * (PW - L - R));

  // ---- bars, in density per unit of z --------------------------------------------------------------
  type Bar = { za: number; zb: number; d: number; key: string; zc: number };
  const bars: Bar[] = [];
  if (isK) {
    S.pmf.forEach((p, i) => {
      const kk = S.k0 + i;
      bars.push({ za: (kk - 0.5 - S.mu) / S.sd, zb: (kk + 0.5 - S.mu) / S.sd, d: p * S.sd, key: `k${kk}`, zc: kk });
    });
  } else {
    for (let i = 0; i < NZ; i++) {
      const c = LN.cum[i + 1] - LN.cum[i];
      bars.push({ za: zAt(i), zb: zAt(i + 1), d: c / D.reps / ZS, key: `b${i}`, zc: i });
    }
  }
  const YM = Math.max(0.46, ...bars.map((b) => b.d)) * 1.1;
  const py = (d: number) => r1(T + (1 - d / YM) * (BASE - T));

  const zK = (k - S.mu) / S.sd;
  const zHalf = (k + 0.5 - S.mu) / S.sd;
  const zL = zAt(iz);
  const zLine = isK ? zK : zL;

  const shapes: React.ReactNode[] = [];
  for (const b of bars) {
    const a = Math.max(b.za, Z0), z2 = Math.min(b.zb, Z1);
    if (z2 <= a || b.d <= 0) continue;
    const x0 = px(a), x1 = px(z2);
    const gap = x1 - x0 > 3.5 ? 1 : 0;
    const on = q === "le"
      ? (isK ? b.zc <= k : b.zc + 1 <= iz)
      : (isK ? b.zc < S.mu - C * S.sd || b.zc > S.mu + C * S.sd : b.zb <= -C || b.za >= C);
    shapes.push(<rect key={b.key} x={x0} y={py(b.d)} width={r1(Math.max(0.6, x1 - x0 - gap))} height={r1(BASE - py(b.d))}
      fill={on ? AMBER : "var(--muted)"} opacity={on ? 0.72 : 0.28} />);
    // the one simulated bin that straddles ±1.96: shade the part outside
    if (!isK && q === "middle") {
      for (const edge of [-C, C]) {
        if (b.za < edge && b.zb > edge) {
          const s0 = edge < 0 ? b.za : edge, s1 = edge < 0 ? edge : b.zb;
          shapes.push(<rect key={`${b.key}p${edge}`} x={px(s0)} y={py(b.d)} width={r1(Math.max(0.6, px(s1) - px(s0)))}
            height={r1(BASE - py(b.d))} fill={AMBER} opacity={0.72} />);
        }
      }
    }
  }

  // the standard normal density, and under "≤" its area to the left of the line
  const curve: string[] = [];
  for (let z = Z0; z <= Z1 + 1e-9; z += 0.05) curve.push(`${curve.length ? "L" : "M"}${px(z)},${py(phi(z))}`);
  let area = "";
  if (q === "le") {
    const pts: string[] = [`M${px(Z0)},${BASE}`];
    for (let z = Z0; z < zLine; z += 0.05) pts.push(`L${px(z)},${py(phi(z))}`);
    pts.push(`L${px(zLine)},${py(phi(zLine))}`, `L${px(zLine)},${BASE}`, "Z");
    area = pts.join(" ");
  }

  // ---- labels in the band above the plot --------------------------------------------------------
  const labels: React.ReactNode[] = [];
  const fits = (x: number, w: number, anchor: "start" | "end") =>
    anchor === "start" ? x + w <= PW - R : x - w >= L - 18;
  // A label sits beside the lines it belongs to: right of the rightmost, or left of the leftmost.
  const label = (key: string, zs: number[], y: number, text: string, prefer: "start" | "end") => {
    const w = text.length * 6.4, xr = px(Math.max(...zs)) + 5, xl = px(Math.min(...zs)) - 5;
    const ok = (a: "start" | "end") => fits(a === "start" ? xr : xl, w, a);
    const anchor = ok(prefer) ? prefer : prefer === "start" ? "end" : "start";
    labels.push(<text key={key} x={anchor === "start" ? xr : xl} y={y} fontSize={11} textAnchor={anchor}
      fill="var(--ink)" style={mono}>{text}</text>);
  };
  const vline = (key: string, z: number, dash: string, strong = true) => (
    <line key={key} x1={px(z)} x2={px(z)} y1={T - 18} y2={BASE} stroke={strong ? "var(--ink)" : "var(--muted)"}
      strokeWidth={strong ? 1.4 : 1.1} strokeDasharray={dash} />
  );
  const lines: React.ReactNode[] = [];
  if (q === "le") {
    lines.push(vline("x", zLine, ""));
    label("lx", [zLine], 13, isK ? `k = ${k}, z = ${signed(zK, 3)}` : `x = ${minus(xOfZ(zL).toFixed(3))}, z = ${signed(zL, 2)}`, zLine > 1.5 ? "end" : "start");
    if (isK) {
      lines.push(vline("h", zHalf, "2 2", false));
      label("lh", [zK, zHalf], 27, "k + ½", zHalf > 1.5 ? "end" : "start");
    }
  } else {
    lines.push(vline("lo", -C, "4 3"), vline("hi", C, "4 3"));
    const below = isK ? FK(Math.ceil(S.mu - C * S.sd) - 1) : LN.below / D.reps;
    const above = isK ? 1 - FK(Math.floor(S.mu + C * S.sd)) : LN.above / D.reps;
    label("l1", [-C], 13, "z = −1.96", "end");
    label("l2", [-C], 27, `below: ${pct(below)}`, "end");
    label("r1", [C], 13, "z = +1.96", "start");
    label("r2", [C], 27, `above: ${pct(above)}`, "start");
  }
  // where a mean loss of 0 sits: nothing can fall to its left
  const zZero = -lossMean / LN.se;
  if (!isK && zZero > Z0) lines.push(vline("zero", zZero, "1 3", false));

  // ---- ticks: z above, the statistic's own units below ------------------------------------------
  const ticks = [-3, -2, -1, 0, 1, 2, 3, 4];
  const fx = (z: number) => minus(isK ? xOfZ(z).toFixed(1) : xOfZ(z).toFixed(3));

  // ---- readouts -----------------------------------------------------------------------------------
  type Tile = { k: string; v: string; s: string };
  let tiles: Tile[];
  if (q === "le" && isK) {
    tiles = [
      { k: `P(K ≤ ${k})`, v: fmt4(FK(k)), s: "exact, counted" },
      { k: "Φ(z)", v: fmt4(Phi(zK)), s: `z = (${k} − ${S.mu.toFixed(1)}) / ${S.sd.toFixed(2)} = ${signed(zK, 3)}` },
      { k: "Φ at k + ½", v: fmt4(Phi(zHalf)), s: `the whole bar for ${k}: z = ${signed(zHalf, 3)}` },
    ];
  } else if (q === "le") {
    const share = LN.cum[iz] / D.reps;
    tiles = [
      { k: `share ≤ ${minus(xOfZ(zL).toFixed(3))}`, v: fmt4(share), s: `of ${D.reps.toLocaleString("en-US")} test sets` },
      { k: "Φ(z)", v: fmt4(Phi(zL)), s: `z = ${signed(zL, 2)} standard errors` },
      { k: "Φ(z) − share", v: signed(Phi(zL) - share, 4), s: "the normal's error here" },
    ];
  } else {
    const below = isK ? FK(Math.ceil(S.mu - C * S.sd) - 1) : LN.below / D.reps;
    const above = isK ? 1 - FK(Math.floor(S.mu + C * S.sd)) : LN.above / D.reps;
    let truth: string;
    if (isK) {
      const qk = (u: number) => { for (let kk = S.k0; kk <= k1; kk++) if (FK(kk) >= u) return kk; return k1; };
      truth = `exact 2.5% and 97.5% points: ${qk(0.025)} and ${qk(0.975)}`;
    } else truth = `simulated 2.5% and 97.5% points: ${LN.q[0].toFixed(3)} and ${LN.q[1].toFixed(3)}`;
    tiles = [
      { k: "below z = −1.96", v: fmt4(below), s: "the normal says 0.0250" },
      { k: "above z = +1.96", v: fmt4(above), s: "the normal says 0.0250" },
      { k: "the normal's 95% range", v: `${fx(-C)} to ${fx(C)}`, s: truth },
    ];
  }

  // ---- what the caption should point out ---------------------------------------------------------
  let note = "";
  if (isK) {
    const top = (n - S.mu) / S.sd, past = 1 - Phi((n + 0.5 - S.mu) / S.sd);
    note = top < Z1 && past >= 0.0005 ? `A score cannot pass ${n}, which is z = ${signed(top, 2)}; the normal puts ${pct(past)} beyond its bar.` : "";
  } else {
    const parts: string[] = [];
    if (zZero > Z0) parts.push(`The dotted line is a mean loss of 0, at z = ${signed(zZero, 2)}: no test set can fall left of it, yet the normal puts ${pct(Phi(zZero))} there.`);
    if (LN.over > 0) parts.push(`${pct(LN.over / D.reps)} of test sets lie beyond z = 5, off the right edge.`);
    note = parts.join(" ");
  }

  // ---- controls -----------------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const sliderRow: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "var(--muted)", margin: "2px 0 6px" };

  const slider = isK ? (
    <label style={sliderRow}>
      <span style={{ minWidth: 14, ...mono, color: "var(--ink)" }}>k</span>
      <input type="range" min={S.k0} max={k1} step={1} value={k} aria-label="k"
        onChange={(e) => setK(Number(e.target.value))} style={{ flex: 1, minWidth: 0, accentColor: AMBER }} />
      <span style={{ ...mono, color: "var(--ink)", minWidth: "4.2em", textAlign: "right" }}>{k}</span>
    </label>
  ) : (
    <label style={sliderRow}>
      <span style={{ minWidth: 14, ...mono, color: "var(--ink)" }}>z</span>
      <input type="range" min={0} max={NZ} step={1} value={iz} aria-label="z"
        onChange={(e) => setIz(Number(e.target.value))} style={{ flex: 1, minWidth: 0, accentColor: AMBER }} />
      <span style={{ ...mono, color: "var(--ink)", minWidth: "4.2em", textAlign: "right" }}>{signed(zL, 1)}</span>
    </label>
  );

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the statistic</span>
        <div role="group" aria-label="statistic" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => pickStat("score")} style={chip(isK)} aria-pressed={isK}>a test set&rsquo;s score</button>
          <button onClick={() => pickStat("loss")} style={chip(!isK)} aria-pressed={!isK}>a test set&rsquo;s mean loss</button>
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>cases in the test set</span>
        <div role="group" aria-label="test-set size" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.sizes.map((s) => (
            <button key={s} onClick={() => pickN(s)} style={chip(n === s)} aria-pressed={n === s}>{s.toLocaleString("en-US")}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the question</span>
        <div role="group" aria-label="question" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setQ("le")} style={chip(q === "le")} aria-pressed={q === "le"}>{isK ? "P(K ≤ k)" : "P(mean ≤ x)"}</button>
          <button onClick={() => setQ("middle")} style={chip(q === "middle")} aria-pressed={q === "middle"}>the middle 95%</button>
        </div>
      </div>
      {q === "le" && <div style={{ marginBottom: 8 }}>{slider}</div>}

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          {isK ? `the score on ${n.toLocaleString("en-US")} cases, exact` : `the mean loss on ${n.toLocaleString("en-US")} cases, ${D.reps.toLocaleString("en-US")} simulated test sets`},
          drawn on the z scale under the standard normal curve
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`${isK ? "the score" : "the mean loss"} on ${n} cases against the standard normal; ${tiles.map((t) => `${t.k} ${t.v}`).join("; ")}`}>
          {shapes}
          {area && <path d={area} fill="var(--ink)" opacity={0.08} />}
          <path d={curve.join(" ")} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
          {lines}
          {labels}
          <line x1={L} x2={PW - R} y1={BASE} y2={BASE} stroke="var(--border-strong)" strokeWidth={1} />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={px(t)} x2={px(t)} y1={BASE} y2={BASE + 4} stroke="var(--border-strong)" strokeWidth={1} />
              <text x={px(t)} y={BASE + 16} fontSize={10.5} textAnchor="middle" fill="var(--ink)" style={mono}>{t === 0 ? "0" : signed(t, 0)}</text>
              <text x={px(t)} y={BASE + 31} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>{fx(t)}</text>
            </g>
          ))}
          <text x={L - 8} y={BASE + 16} fontSize={10.5} textAnchor="end" fill="var(--ink)" style={mono}>z</text>
          <text x={L - 8} y={BASE + 31} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{isK ? "k" : "x"}</text>
        </svg>
        {note && <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{note}</p>}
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
