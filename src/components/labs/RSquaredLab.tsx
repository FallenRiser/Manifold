"use client";

import { useMemo, useState } from "react";
import { doIt, LabBox, row, signed, Slider } from "@/components/labKit";
import { dot, leastSquares, mean, mulberry32, normal } from "@/lib/fit";

// 20 rows, one column that matters, and up to 15 columns of random numbers, all fitted for real.
// The third bar is exact as well: the columns are independent standard normals and the true weights are
// known, so the squared error on a new row is noise² + the squared distance of the weights from the truth.
// The 20 rows are an ordinary sample: close to the median of 600.

const N = 20, JUNK = 15, TRUE = 1.2;
const DATA = (() => {
  const rand = mulberry32(539), x = Array.from({ length: N }, () => normal(rand));
  return { x, y: x.map((v) => TRUE * v + normal(rand)), first: x.map(() => Array.from({ length: JUNK }, () => normal(rand))) };
})();

function scores(junk: number[][], p: number) {
  const { x, y } = DATA, X = x.map((v, i) => [1, v, ...junk[i].slice(0, p)]), w = leastSquares(X, y), m = mean(y);
  const left = y.reduce((s, v, i) => s + (v - dot(X[i], w)) ** 2, 0) / y.reduce((s, v) => s + (v - m) ** 2, 0), used = p + 1;
  const off = w.reduce((s, v, j) => s + (v - (j === 1 ? TRUE : 0)) ** 2, 0);
  return { plain: 1 - left, adjusted: 1 - (left * (N - 1)) / (N - used - 1), fresh: 1 - (1 + off) / (1 + TRUE ** 2) };
}

export function RSquaredLab() {
  const [p, setP] = useState(0);
  const [draw, setDraw] = useState(0);
  const junk = useMemo(() => { if (!draw) return DATA.first; const rand = mulberry32(7000 + draw); return DATA.x.map(() => Array.from({ length: JUNK }, () => normal(rand))); }, [draw]);
  const all = useMemo(() => Array.from({ length: JUNK + 1 }, (_, k) => scores(junk, k)), [junk]);
  const now = all[p];
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>20 rows, one real column, and junk</span>
        <button onClick={() => setDraw((v) => v + 1)} style={doIt}>Other junk</button>
      </div>
      <Bar name="R²" note="on the 20 rows it was fitted to" v={now.plain} ink="var(--mark-regression)" />
      <Bar name="Adjusted R²" note="with the charge for each column" v={now.adjusted} ink="var(--mark-classification)" />
      <Bar name="R² on new rows" note="what you&rsquo;d really get" v={now.fresh} ink="var(--mark-neural)" />
      <div style={{ marginTop: 16 }}><Slider label="Columns of random numbers added" show={p} value={p} min={0} max={JUNK} step={1} onChange={setP} /></div>
    </LabBox>
  );
}

function Bar({ name, note, v, ink }: { name: string; note: React.ReactNode; v: number; ink: string }) {
  return (
    <div style={{ marginBottom: 13 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline", fontSize: 14, marginBottom: 5 }}>
        <span><b style={{ fontWeight: 600 }}>{name}</b> <span style={{ color: "var(--muted)" }}>{note}</span></span>
        <span className="font-display" style={{ fontSize: 20, fontVariantNumeric: "tabular-nums" }}>{signed(v)}</span>
      </div>
      <div style={{ height: 14, borderRadius: 7, background: "var(--surface-2)", overflow: "hidden" }}><div style={{ height: "100%", width: `${Math.max(0, Math.min(1, v)) * 100}%`, borderRadius: 7, background: ink }} /></div>
    </div>
  );
}
