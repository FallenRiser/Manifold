"use client";

import { useState } from "react";
import cd from "@/data/inference/cdf.json";

// The CDF and its inverse, on two random variables from the world. K is the number right on a test
// set of 500 (discrete: its CDF is a staircase), L is the loss on one case drawn from the 100,000
// (nearly continuous: its CDF is a curve). Ask "P(X ≤ x)", "P(a < X ≤ b)" or "which x has F(x) = u";
// the top panel shades the probability as bars or area, the bottom panel reads it off the CDF.
//
// Data: `python scripts/inference_cases.py cdf` — K's exact hypergeometric pmf and CDF for 380..460,
// and the world's F on a 0.01 grid and Q on a 0.001 grid of probabilities.

const D = cd as unknown as {
  score: { k0: number; pmf: number[]; F: number[]; mean: number; obs: number };
  loss: { dx: number; F: number[]; du: number; Q: number[]; mean: number; acc: number };
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;

type Variable = "score" | "loss";
type Question = "le" | "between" | "quantile";

// --- K, the score ---------------------------------------------------------------------------
const K0 = D.score.k0, K1 = K0 + D.score.F.length - 1;
const FK = (k: number) => (k < K0 ? 0 : k > K1 ? 1 : D.score.F[k - K0]);
const PK = (k: number) => (k < K0 || k > K1 ? 0 : D.score.pmf[k - K0]);
const QK = (u: number) => {
  for (let k = K0; k <= K1; k++) if (D.score.F[k - K0] >= u - 1e-12) return k;
  return K1;
};
// --- L, the loss ----------------------------------------------------------------------------
const FL = (x: number) => D.loss.F[Math.min(D.loss.F.length - 1, Math.max(0, Math.round(x / D.loss.dx)))];
const QL = (u: number) => D.loss.Q[Math.min(D.loss.Q.length - 1, Math.max(0, Math.round(u / D.loss.du)))];
const LN2 = 0.6931;
const MEDIAN = QL(0.5);
// density on bins of 0.05, from differences of F
const BW = 0.05, LMAX = 3;
const DENS = Array.from({ length: Math.round(LMAX / BW) }, (_, i) => {
  const a = D.loss.F[Math.round((i * BW) / D.loss.dx)], b = D.loss.F[Math.round(((i + 1) * BW) / D.loss.dx)];
  return (b - a) / BW;
});
const DMAX = Math.max(...DENS) * 1.08;
const PMAX = Math.max(...D.score.pmf) * 1.12;

const PW = 600, L = 40, R = 16;
const TH = 150, TT = 12, TB = 28;      // top panel: pmf / density
const CH = 216, CT = 14, CB = 38;      // bottom panel: the CDF

const fmt4 = (v: number) => v.toFixed(4);

export default function CdfLab() {
  const [v, setV] = useState<Variable>("score");
  const [q, setQ] = useState<Question>("le");
  const [kx, setKx] = useState(D.score.obs);
  const [ka, setKa] = useState(410);
  const [kb, setKb] = useState(430);
  const [lx, setLx] = useState(1);
  const [la, setLa] = useState(0.5);
  const [lb, setLb] = useState(2);
  const [ku, setKu] = useState(0.05);
  const [lu, setLu] = useState(0.9);

  const isK = v === "score";
  const X0 = isK ? 384 : 0, X1 = isK ? 456 : LMAX;
  const px = (x: number) => r1(L + ((Math.min(Math.max(x, X0), X1) - X0) / (X1 - X0)) * (PW - L - R));
  const tyPx = (d: number) => r1(TT + (1 - d / (isK ? PMAX : DMAX)) * (TH - TT - TB));
  const cy = (p: number) => r1(CT + (1 - p) * (CH - CT - CB));
  const TBASE = TH - TB, CBASE = CH - CB;

  // the event shaded in the top panel, as an interval (lo, hi]
  const u = isK ? ku : lu;
  let lo = -Infinity, hi = Infinity;
  if (q === "le") hi = isK ? kx : lx;
  if (q === "between") { lo = isK ? ka : la; hi = isK ? kb : lb; }
  if (q === "quantile") hi = isK ? QK(ku) : QL(lu);
  const F = isK ? FK : FL;
  const prob = q === "between" ? F(hi) - F(lo) : F(hi);

  // ---- top panel --------------------------------------------------------------------------------
  const top: React.ReactNode[] = [];
  if (isK) {
    for (let k = 385; k <= 455; k++) {
      const on = k > lo && k <= hi;
      const x0 = px(k - 0.4), x1 = px(k + 0.4);
      top.push(<rect key={k} x={x0} y={tyPx(PK(k))} width={r1(x1 - x0)} height={r1(TBASE - tyPx(PK(k)))}
        fill={on ? AMBER : "var(--muted)"} opacity={on ? 0.8 : 0.3} />);
    }
  } else {
    DENS.forEach((d, i) => {
      const a = i * BW, b = (i + 1) * BW;
      top.push(<rect key={`b${i}`} x={px(a)} y={tyPx(d)} width={r1(px(b) - px(a) - 0.5)} height={r1(TBASE - tyPx(d))}
        fill="var(--muted)" opacity={0.3} />);
      const s0 = Math.max(a, lo), s1 = Math.min(b, hi);
      if (s1 > s0) top.push(<rect key={`s${i}`} x={px(s0)} y={tyPx(d)} width={Math.max(0.5, r1(px(s1) - px(s0) - (s1 === b ? 0.5 : 0)))}
        height={r1(TBASE - tyPx(d))} fill={AMBER} opacity={0.8} />);
    });
  }

  // ---- bottom panel: the CDF -------------------------------------------------------------------
  let cdfPath = "";
  if (isK) {
    const parts: string[] = [`M${px(X0)},${cy(FK(384))}`];
    for (let k = 385; k <= 456; k++) parts.push(`H${px(k)}`, `M${px(k)},${cy(FK(k))}`);
    cdfPath = parts.join(" ");
  } else {
    cdfPath = Array.from({ length: Math.round(LMAX / D.loss.dx) + 1 }, (_, j) => {
      const x = j * D.loss.dx;
      return `${j ? "L" : "M"}${px(x)},${cy(FL(x))}`;
    }).join(" ");
  }

  const xTicks = isK ? [390, 400, 410, 420, 430, 440, 450] : [0, 0.5, 1, 1.5, 2, 2.5, 3];
  const xLabel = isK ? "K, the number right out of 500" : "L, the loss on one case";
  const name = isK ? "K" : "L";
  const fx = (x: number) => (isK ? String(x) : x.toFixed(2));

  // Label placement: try a few spots and take the first inside the plot and off the curve. F only
  // rises, so the curve's height across a box's width runs from F(left edge) to F(right edge), and the
  // box is clear when the curve passes wholly above or wholly below it.
  type Spot = [number, number, "start" | "end"];
  const dataX = (pix: number) => X0 + ((pix - L) / (PW - L - R)) * (X1 - X0);
  const Fat = (xd: number) => (isK ? FK(Math.floor(xd)) : FL(Math.min(Math.max(xd, 0), LMAX)));
  const place = (text: string, spots: Spot[]): Spot => {
    const w = text.length * 6.9;
    const clear = ([tx, ty, a]: Spot) => {
      const x0 = a === "end" ? tx - w : tx, x1 = a === "end" ? tx : tx + w, y0 = ty - 10, y1 = ty + 3;
      if (x0 < L + 2 || x1 > PW - R - 2 || y0 < CT || y1 > CBASE - 1) return false;
      return cy(Fat(dataX(x1))) > y1 + 1 || cy(Fat(dataX(x0))) < y0 - 1;
    };
    return spots.find(clear) ?? spots[0];
  };

  // markers on the CDF
  const marks: React.ReactNode[] = [];
  const guide = { stroke: AMBER, strokeWidth: 1.4, strokeDasharray: "4 3" } as const;
  const xEnd = PW - R;
  if (q === "le" || q === "quantile") {
    const x = hi, p = F(x);
    marks.push(<line key="v" x1={px(x)} x2={px(x)} y1={CBASE} y2={cy(p)} {...guide} />);
    marks.push(<line key="h" x1={L} x2={px(x)} y1={cy(p)} y2={cy(p)} {...guide} />);
    if (q === "quantile") {
      marks.push(<line key="u" x1={L} x2={px(x)} y1={cy(u)} y2={cy(u)} stroke="var(--ink)" strokeWidth={1.2} />);
    }
    if (isK) {
      marks.push(<circle key="o" cx={px(x)} cy={cy(FK(x - 1))} r={3.6} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.4} />);
      marks.push(<circle key="f" cx={px(x)} cy={cy(FK(x))} r={3.8} fill="var(--ink)" />);
    } else {
      marks.push(<circle key="f" cx={px(x)} cy={cy(p)} r={3.8} fill="var(--ink)" />);
    }
    const lab = q === "quantile" ? `Q(${u.toFixed(3)}) = ${fx(x)}` : `F(${fx(x)}) = ${fmt4(p)}`;
    const [tx, ty, ta] = place(lab, [
      [px(x) - 8, cy(p) - 8, "end"], [px(x) + 8, cy(p) + 16, "start"], [px(x) + 8, cy(p) - 8, "start"],
      [px(x) - 8, cy(p) + 16, "end"], [px(x) - 8, CBASE - 6, "end"], [px(x) + 8, CBASE - 6, "start"],
      [px(x) + 8, CT + 12, "start"], [px(x) - 8, CT + 12, "end"],
    ]);
    marks.push(<text key="t" x={tx} y={ty} fontSize={11.5} textAnchor={ta} fill="var(--ink)" style={mono}>{lab}</text>);
  } else {
    const pa = F(lo), pb = F(hi);
    marks.push(<line key="va" x1={px(lo)} x2={px(lo)} y1={CBASE} y2={cy(pa)} {...guide} />);
    marks.push(<line key="vb" x1={px(hi)} x2={px(hi)} y1={CBASE} y2={cy(pb)} {...guide} />);
    marks.push(<line key="ha" x1={px(lo)} x2={xEnd - 4} y1={cy(pa)} y2={cy(pa)} {...guide} />);
    marks.push(<line key="hb" x1={px(hi)} x2={xEnd - 4} y1={cy(pb)} y2={cy(pb)} {...guide} />);
    marks.push(<line key="br" x1={xEnd - 4} x2={xEnd - 4} y1={cy(pa)} y2={cy(pb)} stroke="var(--ink)" strokeWidth={2} />);
    marks.push(<circle key="fa" cx={px(lo)} cy={cy(pa)} r={3.4} fill="var(--ink)" />);
    marks.push(<circle key="fb" cx={px(hi)} cy={cy(pb)} r={3.4} fill="var(--ink)" />);
    const mid = r1((cy(pa) + cy(pb)) / 2 + 4);
    const lab = `F(${fx(hi)}) − F(${fx(lo)}) = ${fmt4(pb - pa)}`;
    const spots: Spot[] = [
      [xEnd - 10, mid, "end"], [xEnd - 10, cy(pa) + 15, "end"], [L + 6, mid, "start"], [L + 6, cy(pb) - 7, "start"],
      [L + 6, CT + 12, "start"], [xEnd - 10, CBASE - 6, "end"], [L + 6, cy(pa) + 15, "start"],
    ];
    // a gap narrower than the text cannot hold it beside the bracket
    const [tx, ty, ta] = place(lab, cy(pa) - cy(pb) < 18 ? spots.slice(1) : spots);
    marks.push(<text key="t" x={tx} y={ty} fontSize={11.5} textAnchor={ta} fill="var(--ink)" style={mono}>{lab}</text>);
  }

  // ---- readouts ---------------------------------------------------------------------------------
  type Tile = { k: string; v: string; s: string };
  let tiles: Tile[] = [];
  if (isK && q === "le") tiles = [
    { k: `P(K ≤ ${kx})`, v: fmt4(FK(kx)), s: `F(${kx})` },
    { k: `P(K < ${kx})`, v: fmt4(FK(kx - 1)), s: `F(${kx - 1}): one step down` },
    { k: `P(K = ${kx})`, v: fmt4(PK(kx)), s: "the height of the jump" },
  ];
  if (isK && q === "between") tiles = [
    { k: `P(${ka} < K ≤ ${kb})`, v: fmt4(FK(kb) - FK(ka)), s: `F(${kb}) − F(${ka})` },
    { k: `P(${ka} ≤ K ≤ ${kb})`, v: fmt4(FK(kb) - FK(ka - 1)), s: `F(${kb}) − F(${ka - 1})` },
    { k: "outside", v: fmt4(1 - (FK(kb) - FK(ka))), s: "1 − the first" },
  ];
  if (isK && q === "quantile") {
    const k = QK(ku);
    tiles = [
      { k: `Q(${ku.toFixed(3)})`, v: String(k), s: "the smallest k with F(k) ≥ u" },
      { k: `F(${k})`, v: fmt4(FK(k)), s: "at or above u" },
      { k: `F(${k - 1})`, v: fmt4(FK(k - 1)), s: "below u" },
    ];
  }
  if (!isK && q === "le") tiles = [
    { k: `P(L ≤ ${lx.toFixed(2)})`, v: fmt4(FL(lx)), s: `F(${lx.toFixed(2)})` },
    { k: `P(L > ${lx.toFixed(2)})`, v: fmt4(1 - FL(lx)), s: `1 − F(${lx.toFixed(2)})` },
    { k: "for comparison", v: MEDIAN.toFixed(4), s: `the median; the mean is ${D.loss.mean.toFixed(4)}` },
  ];
  if (!isK && q === "between") tiles = [
    { k: `P(${la.toFixed(2)} < L ≤ ${lb.toFixed(2)})`, v: fmt4(FL(lb) - FL(la)), s: "F(b) − F(a)" },
    { k: `F(${lb.toFixed(2)})`, v: fmt4(FL(lb)), s: "everything up to b" },
    { k: `F(${la.toFixed(2)})`, v: fmt4(FL(la)), s: "minus everything up to a" },
  ];
  if (!isK && q === "quantile") {
    const x = QL(lu);
    tiles = [
      { k: `Q(${lu.toFixed(3)})`, v: x.toFixed(4), s: "the loss at that rank" },
      { k: `F(${x.toFixed(4)})`, v: fmt4(FL(x)), s: "back to u, to the grid" },
      { k: "cases at or below", v: Math.round(lu * 100000).toLocaleString("en-US"), s: "of the world's 100,000" },
    ];
  }

  // ---- controls -----------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const sliderRow: React.CSSProperties = { display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "var(--muted)", margin: "2px 0 6px" };

  const slider = (label: string, value: number, set: (n: number) => void, min: number, max: number, step: number, shown: string) => (
    <label style={sliderRow}>
      <span style={{ minWidth: 14, ...mono, color: "var(--ink)" }}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={(e) => set(Number(e.target.value))} style={{ flex: 1, minWidth: 0, accentColor: AMBER }} />
      <span style={{ ...mono, color: "var(--ink)", minWidth: "3.6em", textAlign: "right" }}>{shown}</span>
    </label>
  );

  let sliders: React.ReactNode;
  if (q === "le") sliders = isK
    ? slider("x", kx, setKx, 385, 455, 1, String(kx))
    : slider("x", lx, setLx, 0, 3, 0.01, lx.toFixed(2));
  else if (q === "between") sliders = isK ? (
    <>
      {slider("a", ka, (n) => setKa(Math.min(n, kb - 1)), 385, 454, 1, String(ka))}
      {slider("b", kb, (n) => setKb(Math.max(n, ka + 1)), 386, 455, 1, String(kb))}
    </>
  ) : (
    <>
      {slider("a", la, (n) => setLa(Math.min(n, Math.round((lb - 0.01) * 100) / 100)), 0, 2.99, 0.01, la.toFixed(2))}
      {slider("b", lb, (n) => setLb(Math.max(n, Math.round((la + 0.01) * 100) / 100)), 0.01, 3, 0.01, lb.toFixed(2))}
    </>
  );
  else sliders = isK
    ? slider("u", ku, setKu, 0.001, 0.999, 0.001, ku.toFixed(3))
    : slider("u", lu, setLu, 0.001, 0.999, 0.001, lu.toFixed(3));

  const tailNote = !isK ? `${((1 - FL(LMAX)) * 100).toFixed(1)}% of cases lie beyond ${LMAX}` : "";

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 }}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the random variable</span>
        <div role="group" aria-label="random variable" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setV("score")} style={chip(isK)} aria-pressed={isK}>a test set&rsquo;s score</button>
          <button onClick={() => setV("loss")} style={chip(!isK)} aria-pressed={!isK}>one case&rsquo;s loss</button>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 }}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>the question</span>
        <div role="group" aria-label="question" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          <button onClick={() => setQ("le")} style={chip(q === "le")} aria-pressed={q === "le"}>P({name} ≤ x)</button>
          <button onClick={() => setQ("between")} style={chip(q === "between")} aria-pressed={q === "between"}>P(a &lt; {name} ≤ b)</button>
          <button onClick={() => setQ("quantile")} style={chip(q === "quantile")} aria-pressed={q === "quantile"}>which x has F(x) = u?</button>
        </div>
      </div>
      <div style={{ marginBottom: 8 }}>{sliders}</div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          {isK ? "the chance of each score, P(K = k): the shaded bars add up to the answer"
            : "how the world’s losses are spread: the shaded area is the answer"}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${TH}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`${isK ? "probability of each score" : "density of the loss"}, with the event shaded; probability ${fmt4(prob)}`}>
          {top}
          {isK && (
            <g>
              <line x1={px(D.score.obs)} x2={px(D.score.obs)} y1={TBASE} y2={TBASE + 5} stroke="var(--ink)" strokeWidth={1.5} />
              <text x={px(D.score.obs)} y={TT + 8} fontSize={10.5} textAnchor="middle" fill="var(--muted)">your test set</text>
              <line x1={px(D.score.obs)} x2={px(D.score.obs)} y1={TT + 12} y2={tyPx(PK(D.score.obs)) - 3} stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 2" />
            </g>
          )}
          {!isK && (
            <g>
              <line x1={px(LN2)} x2={px(LN2)} y1={TT + 14} y2={TBASE} stroke="var(--ink)" strokeWidth={1} strokeDasharray="3 3" />
              <text x={px(LN2) + 5} y={TT + 22} fontSize={10.5} fill="var(--muted)">ln 2: right to the left, wrong to the right</text>
              <text x={PW - R} y={TT + 46} fontSize={10.5} textAnchor="end" fill="var(--muted)">{tailNote}</text>
            </g>
          )}
          <line x1={L} x2={PW - R} y1={TBASE} y2={TBASE} stroke="var(--border-strong)" strokeWidth={1} />
          {xTicks.map((t) => (
            <text key={t} x={px(t)} y={TH - 10} fontSize={10.5} textAnchor="middle" fill="var(--faint)">{isK ? t : t.toFixed(1)}</text>
          ))}
        </svg>
      </figure>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          the CDF, F(x) = P({name} ≤ x){isK ? ": a staircase that jumps at every whole number" : ": a curve, since no single loss carries visible probability"}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${CH}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`the cumulative distribution function of ${name}, with the question marked`}>
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <g key={p}>
              <line x1={L} x2={PW - R} y1={cy(p)} y2={cy(p)} stroke="var(--border)" strokeWidth={1} />
              <text x={L - 6} y={cy(p) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)">{p === 0 || p === 1 ? p : p.toFixed(2)}</text>
            </g>
          ))}
          <path d={cdfPath} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
          {marks}
          <line x1={L} x2={PW - R} y1={CBASE} y2={CBASE} stroke="var(--border-strong)" strokeWidth={1} />
          {xTicks.map((t) => (
            <text key={t} x={px(t)} y={CBASE + 17} fontSize={10.5} textAnchor="middle" fill="var(--faint)">{isK ? t : t.toFixed(1)}</text>
          ))}
          <text x={r1(L + (PW - L - R) / 2)} y={CH - 5} fontSize={10.5} textAnchor="middle" fill="var(--muted)">{xLabel}</text>
        </svg>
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
