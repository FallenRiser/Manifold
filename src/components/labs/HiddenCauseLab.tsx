"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pathOf } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";

// A world with one hidden number z. It's drawn from a bell curve, bent by f, and a little noise comes on top: that's x, and x is
// all we get to see. The same world as in scripts/gen_cases.py, part "bound".

export const f = (z: number) => 1.6 * Math.tanh(1.2 * z), S = 0.4;
export const norm = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / Math.sqrt(2 * Math.PI);
const Z = Array.from({ length: 241 }, (_, i) => -3 + i * 0.025);
export const seen = (x: number) => Z.reduce((s, z) => s + norm(z, 0, 1) * norm(x, f(z), S), 0) * 0.025;
/** which hidden numbers may have caused this x? */
export function cause(x: number) { const w = Z.map((z) => norm(z, 0, 1) * norm(x, f(z), S)), t = w.reduce((a, b) => a + b, 0) * 0.025, p = w.map((v) => v / t), m = p.reduce((s, v, i) => s + v * Z[i], 0) * 0.025; return { p, mean: m, sd: Math.sqrt(p.reduce((s, v, i) => s + v * (Z[i] - m) ** 2, 0) * 0.025) }; }

export function HiddenCauseLab() {
  const [n, setN] = useState(60);
  const [x, setX] = useState(1.2);
  const r = mulberry32(3), pts = Array.from({ length: 400 }, () => { const z = bell(r); return [z, f(z) + S * bell(r)] as const; }).slice(0, n), c = cause(x), H = 330;
  return (
    <LabBox accent="var(--c-dimred)">
      <Plot h={H} label="Hidden number from left to right, what we see upwards, with their distributions along the edges">
        {(w) => {
          const L = 88, B = H - 74, X = (z: number) => L + ((z + 3) / 6) * (w - L - 10), Y = (v: number) => 12 + ((2.8 - v) / 5.6) * (B - 12), top = Math.max(...c.p);
          return (
            <>
              <rect x={L} y={12} width={r2(w - L - 10)} height={B - 12} rx={9} fill="var(--canvas)" stroke="var(--border-strong)" />
              <path d={pathOf(Z.map((z) => [X(z), Y(f(z))] as const))} fill="none" stroke="var(--ink)" strokeWidth={2} opacity={0.6} />
              {pts.map(([z, v], i) => <circle key={i} cx={r2(X(Math.max(-3, Math.min(3, z))))} cy={r2(Y(Math.max(-2.8, Math.min(2.8, v))))} r={2.6} fill="var(--lab)" opacity={0.6} />)}
              <path d={`M${r2(X(-3))} ${B}` + Z.map((z) => `L${r2(X(z))} ${r2(B + 4 + norm(z, 0, 1) * 95)}`).join("") + `L${r2(X(3))} ${B}Z`} fill="var(--mark-data)" opacity={0.45} />
              <path d={`M${L} ${r2(Y(-2.8))}` + Array.from({ length: 113 }, (_, i) => -2.8 + i * 0.05).map((v) => `L${r2(L - 4 - seen(v) * 185)} ${r2(Y(v))}`).join("") + `L${L} ${r2(Y(2.8))}Z`} fill="var(--lab)" opacity={0.4} />
              <line x1={8} x2={w - 10} y1={r2(Y(x))} y2={r2(Y(x))} stroke="var(--mark-neural)" strokeWidth={2} strokeDasharray="5 4" />
              <path d={`M${r2(X(-3))} ${r2(Y(x))}` + Z.map((z, i) => `L${r2(X(z))} ${r2(Y(x) - (c.p[i] / top) * 58)}`).join("") + `L${r2(X(3))} ${r2(Y(x))}Z`} fill="var(--mark-neural)" opacity={0.4} />
              <text x={r2((L + w) / 2)} y={H - 8} textAnchor="middle" fontSize={12.5} fill="var(--muted)">hidden number z</text>
              <text x={L - 8} y={24} textAnchor="end" fontSize={12.5} fill="var(--muted)">what we see, x</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 8 }}><Slider label="cases" show={n} value={n} min={0} max={400} step={10} onChange={setN} /><Slider label="you see x =" show={x.toFixed(1)} value={x} min={-2.4} max={2.4} step={0.1} onChange={setX} /></div>
      <div style={{ ...row, marginTop: 11 }}><Tile label="how often do you see something like it?" value={seen(x).toFixed(2)} note="p(x), the violet curve" /><Tile label="the cause was probably near" value={c.mean.toFixed(2).replace("-", "−")} color="var(--mark-neural)" /><Tile label="give or take" value={c.sd.toFixed(2)} note="the orange hill" /></div>
      <div role="status" style={say}>{Math.abs(x) > 1.8 ? "Out here, the curve is flat. Very different hidden numbers lead to nearly the same x, so you can’t say much about the cause." : "Go along the orange line. Where it runs through many points, those hidden numbers are likely causes."}</div>
    </LabBox>
  );
}
