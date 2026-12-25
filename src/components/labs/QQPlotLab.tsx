"use client";

import { useMemo, useState } from "react";
import { Axes, Choose, doIt, LabBox, Plot, row, signed, Slider } from "@/components/labKit";
import { mean, mulberry32, normal, spread } from "@/lib/fit";
import { shapeOf } from "@/lib/shapes";

// A Q–Q plot of 60 residuals. The same 60 normal draws are bent into the chosen shape, so moving the
// slider moves the very same points, and at zero you see how far an honest bell strays by luck alone.

const N = 60;
/** the z with a share p below it */
function probit(p: number): number {
  if (p > 0.5) return -probit(1 - p);
  const t = Math.sqrt(-2 * Math.log(p));
  return -(t - (2.515517 + t * (0.802853 + t * 0.010328)) / (1 + t * (1.432788 + t * (0.189269 + t * 0.001308))));
}
const THEORY = Array.from({ length: N }, (_, i) => probit((i + 0.5) / N));

export function QQPlotLab() {
  const [kind, setKind] = useState<"skew" | "tails">("skew");
  const [k, setK] = useState(0);
  const [draw, setDraw] = useState(3);
  const z = useMemo(() => { const rand = mulberry32(100 + draw); return Array.from({ length: N }, () => normal(rand)).sort((a, b) => a - b); }, [draw]);
  const ys = useMemo(() => {
    const s = kind === "skew" ? shapeOf(k) : shapeOf(0, 2 ** -k), v = z.map(s.from), m = mean(v), d = spread(v);
    return v.map((t) => (t - m) / d);
  }, [z, kind, k]);
  const name = Math.abs(k) < 0.05 ? "a true bell" : kind === "skew" ? (k > 0 ? "long tail on the right" : "long tail on the left") : k > 0 ? "heavy tails" : "light tails";
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <Choose label="What to change" value={kind} onChange={(v) => { setKind(v); setK(0); }} options={[["skew", "Skew it"], ["tails", "Change the tails"]] as const} />
        <button style={doIt} onClick={() => setDraw((v) => v + 1)}>New sample</button>
      </div>
      <div style={{ maxWidth: 400, margin: "0 auto" }}>
        <Plot h={330} label={`Q–Q plot of 60 residuals: ${name}`}>{(w) => {
          const box = { l: 36, r: w - 6, t: 22, b: 292 };
          const x = (v: number) => box.l + ((v + 2.9) / 5.8) * (box.r - box.l), y = (v: number) => box.b - ((Math.max(-3.8, Math.min(4.4, v)) + 3.9) / 8.4) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={[-2, -1, 0, 1, 2]} ys={[-3, -2, -1, 0, 1, 2, 3, 4]} fx={(v) => signed(v, 0)} fy={(v) => signed(v, 0)} xName="where a bell would put this point" yName="where it is" />
              <line x1={x(-2.9)} y1={y(-2.9)} x2={x(2.9)} y2={y(2.9)} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" />
              {ys.map((v, i) => <circle key={i} cx={x(THEORY[i]).toFixed(1)} cy={y(v).toFixed(1)} r={4} fill="var(--mark-regression)" fillOpacity={0.8} />)}
            </>
          );
        }}</Plot>
      </div>
      <Slider label={kind === "skew" ? "Skew" : "Tails"} show={name} value={k} min={-1} max={1} step={0.05} onChange={setK} />
    </LabBox>
  );
}
