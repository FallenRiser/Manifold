"use client";

import { useMemo, useState } from "react";
import { Axes, Choose, doIt, Keys, LabBox, pathOf, Plot, row, Tile } from "@/components/labKit";
import { mulberry32, normal } from "@/lib/fit";

// One sample can't show what weighting buys: on most samples the two lines nearly coincide. So this draws
// 30 samples from the same fan-shaped world, y = 3 + 1.5x + noise whose spread grows from 0.3 to 3.8, and
// fits every one of them. The spread of the slope is exact, from the two variance formulas.

const N = 30, FITS = 30, XS = Array.from({ length: N }, (_, i) => (i / (N - 1)) * 10), SD = XS.map((x) => 0.3 + 0.35 * x), W = SD.map((s) => 1 / (s * s));
const line = (ys: number[], w: number[]) => {
  let sw = 0, sx = 0, sy = 0, xx = 0, xy = 0;
  XS.forEach((x, i) => { sw += w[i]; sx += w[i] * x; sy += w[i] * ys[i]; xx += w[i] * x * x; xy += w[i] * x * ys[i]; });
  const b = (sw * xy - sx * sy) / (sw * xx - sx * sx);
  return { a: (sy - b * sx) / sw, b };
};
const FLAT = XS.map(() => 1);
const SPREAD = (() => {
  const sxx = XS.reduce((s, x) => s + (x - 5) ** 2, 0), sw = W.reduce((s, v) => s + v, 0), mw = XS.reduce((s, x, i) => s + W[i] * x, 0) / sw;
  return { plain: Math.sqrt(XS.reduce((s, x, i) => s + ((x - 5) * SD[i]) ** 2, 0)) / sxx, weighted: 1 / Math.sqrt(XS.reduce((s, x, i) => s + W[i] * (x - mw) ** 2, 0)) };
})();

export function WLSLab() {
  const [how, setHow] = useState<"plain" | "weighted">("plain");
  const [draw, setDraw] = useState(0);
  const samples = useMemo(() => { const rand = mulberry32(60 + draw); return Array.from({ length: FITS }, () => XS.map((x, i) => 3 + 1.5 * x + SD[i] * normal(rand))); }, [draw]);
  const fits = samples.map((ys) => line(ys, how === "plain" ? FLAT : W)), slopes = fits.map((f) => f.b);
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Choose label="How to fit" value={how} onChange={setHow} options={[["plain", "Every point equal"], ["weighted", "Weighted by 1/variance"]] as const} />
        <button style={doIt} onClick={() => setDraw((v) => v + 1)}>30 new samples</button>
      </div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "30 fits, one per sample" }, { ink: "var(--ink)", name: "the true line", dash: true }, { ink: "var(--ink)", name: "one of the samples, sized by weight", dot: true }]} />
      <Plot h={270} label={`Thirty ${how} least-squares lines`}>{(w) => {
        const box = { l: 32, r: w - 6, t: 8, b: 244 }, x = (v: number) => box.l + 8 + (v / 10) * (box.r - box.l - 16), y = (v: number) => box.b - ((v + 1) / 26) * (box.b - box.t);
        return (
          <>
            <Axes x={x} y={y} box={box} xs={[0, 2, 4, 6, 8, 10]} ys={[0, 5, 10, 15, 20]} />
            {fits.map((f, i) => <path key={i} d={pathOf([[x(0), y(f.a)], [x(10), y(f.a + 10 * f.b)]])} stroke="var(--mark-regression)" strokeWidth={1.6} strokeOpacity={0.5} fill="none" />)}
            <path d={pathOf([[x(0), y(3)], [x(10), y(18)]])} stroke="var(--ink)" strokeWidth={2} strokeDasharray="5 4" fill="none" />
            {XS.map((v, i) => <circle key={i} cx={x(v).toFixed(1)} cy={y(samples[0][i]).toFixed(1)} r={how === "plain" ? 3.4 : (1.8 + 5 * Math.sqrt(W[i] / W[0])).toFixed(1)} fill="var(--ink)" fillOpacity={0.65} />)}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="lowest slope" value={Math.min(...slopes).toFixed(2)} />
        <Tile label="highest slope" value={Math.max(...slopes).toFixed(2)} />
        <Tile label="typical miss" value={SPREAD[how].toFixed(3)} note="over every possible sample" />
      </div>
    </LabBox>
  );
}
