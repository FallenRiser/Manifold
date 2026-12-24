"use client";

import { useState } from "react";
import { Plane, planeOf, Tags, type V } from "@/components/plane";

// Two features that say nearly the same thing. Eight data sets come from one truth, and each gives a pair of weights. The
// penalty pulls all eight towards 0. The mean of the eight and their spread are computed from the eight dots.

export const TRUTH: V = [2, 1], ALIKE = 0.9, NOISE = 0.5;
const H = Math.SQRT1_2;
/** the eight noises have the mean 0, the same spread in both directions, and no correlation */
const NOISES: V[] = Array.from({ length: 8 }, (_, k) => [Math.SQRT2 * Math.cos(((k + 0.5) * Math.PI) / 4), Math.SQRT2 * Math.sin(((k + 0.5) * Math.PI) / 4)]);

/** the ridge weights of one data set. XᵀX is [[1, c], [c, 1]], which stretches (1, 1) by 1 + c and (1, −1) by 1 − c */
export function ridge([z1, z2]: V, lambda: number): V {
  const [su, sv] = [1 + ALIKE, 1 - ALIKE], tu = (TRUTH[0] + TRUTH[1]) * H, tv = (TRUTH[0] - TRUTH[1]) * H;
  const u = (su * tu + Math.sqrt(su) * NOISE * z1) / (su + lambda), v = (sv * tv + Math.sqrt(sv) * NOISE * z2) / (sv + lambda);
  return [(u + v) * H, (u - v) * H];
}
export function tally(lambda: number) {
  const ws = NOISES.map((z) => ridge(z, lambda)), mean: V = [ws.reduce((a, w) => a + w[0], 0) / 8, ws.reduce((a, w) => a + w[1], 0) / 8];
  const bias2 = (mean[0] - TRUTH[0]) ** 2 + (mean[1] - TRUTH[1]) ** 2, spread = ws.reduce((a, w) => a + (w[0] - mean[0]) ** 2 + (w[1] - mean[1]) ** 2, 0) / 8;
  return { ws, mean, bias2, spread, total: bias2 + spread };
}

const p = planeOf([-1, 4.6], [-1.6, 3.6], 66);
const show = (v: number, d = 2) => (Math.round(v * 10 ** d) / 10 ** d || 0).toFixed(d).replace("-", "−");
const STEPS = 40, MAX = 2;

export function RidgeCloudLab() {
  const [lambda, setLambda] = useState(0);
  const t = tally(lambda), plain = tally(0);
  const curve = Array.from({ length: STEPS + 1 }, (_, i) => tally((i * MAX) / STEPS));
  const X = (l: number) => Math.round((36 + (l / MAX) * 348) * 10) / 10, Y = (v: number) => Math.round((120 - (v / 2.8) * 104) * 10) / 10;
  const path = (f: (c: (typeof curve)[number]) => number) => curve.map((c, i) => `${i ? "L" : "M"}${X((i * MAX) / STEPS)} ${Y(f(c))}`).join("");
  const key = (ink: string, text: string) => <span style={{ whiteSpace: "nowrap" }}><i style={{ display: "inline-block", width: 17, height: 4, borderRadius: 2, marginRight: 6, verticalAlign: "middle", background: ink }} />{text}</span>;
  return (
    <div className="not-prose">
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>penalty λ: <b>{show(lambda)}</b>
        <input type="range" min={0} max={MAX} step={0.05} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-regression)", marginTop: 4 }} />
      </label>
      <Plane p={p} still max={420} ticks={1} label={`the weights from eight data sets with penalty ${show(lambda)}, their mean and the true weights`}>
        <path d={plain.ws.map((w, i) => `${i ? "L" : "M"}${p.X(w[0])} ${p.Y(w[1])}`).join("") + "Z"} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
        <line x1={p.X(TRUTH[0])} y1={p.Y(TRUTH[1])} x2={p.X(t.mean[0])} y2={p.Y(t.mean[1])} stroke="var(--mark-neural)" strokeWidth={3} />
        {t.ws.map((w, i) => <circle key={i} cx={p.X(w[0])} cy={p.Y(w[1])} r={5.5} fill="var(--mark-regression)" stroke="var(--surface)" strokeWidth={1.2} />)}
        <circle cx={p.X(t.mean[0])} cy={p.Y(t.mean[1])} r={5} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={1.2} />
        <circle cx={p.X(TRUTH[0])} cy={p.Y(TRUTH[1])} r={8} fill="none" stroke="var(--ink)" strokeWidth={2.4} />
        <Tags p={p} ticks={1} labels={[{ at: TRUTH, text: "truth", from: [0.8, -0.4], gap: 20 }, { at: [4.4, -0.05], text: "w₁", from: [4.4, 2], gap: 14, size: 16 }, { at: [0, 3.4], text: "w₂", from: [-2, 3.4], gap: 12, size: 16 }]} />
      </Plane>
      <svg viewBox="0 0 400 146" role="img" aria-label={`squared bias ${show(t.bias2)}, variance ${show(t.spread)} and their sum ${show(t.total)} at this penalty`} data-still style={{ display: "block", width: "100%", maxWidth: 420, height: "auto", margin: "6px auto 0" }}>
        <path d={`M36 ${Y(0)}H390`} stroke="var(--border-strong)" strokeWidth={1.4} />
        <path d={path((c) => c.bias2)} fill="none" stroke="var(--mark-neural)" strokeWidth={2.4} />
        <path d={path((c) => c.spread)} fill="none" stroke="var(--mark-regression)" strokeWidth={2.4} />
        <path d={path((c) => c.total)} fill="none" stroke="var(--ink)" strokeWidth={2.8} />
        <line x1={X(lambda)} y1={10} x2={X(lambda)} y2={Y(0)} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
        <circle cx={X(lambda)} cy={Y(t.total)} r={5.5} fill="var(--ink)" />
        {[0, 1, 2].map((l) => <text key={l} x={X(l)} y={140} fontSize={15.5} textAnchor="middle" fill="var(--muted)">{l}</text>)}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", justifyContent: "center", fontSize: 14, color: "var(--ink)" }}>{key("var(--mark-neural)", "squared bias")}{key("var(--mark-regression)", "variance")}{key("var(--ink)", "both together")}</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>Mean of the eight: ({show(t.mean[0])}, {show(t.mean[1])}). The truth is (2, 1).</div>
        <div>Squared bias {show(t.bias2)} + variance {show(t.spread)} = <b>{show(t.total)}</b>. Without a penalty it&rsquo;s {show(plain.total)}.</div>
      </div>
    </div>
  );
}
