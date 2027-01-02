"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { cause, f, norm, S } from "./HiddenCauseLab";

// You guess which hidden numbers may have caused x = 1.2, with a bell curve of your own. The bound says how good the guess is,
// and it never gets above the truth. What's missing is exactly the KL divergence.

export const X = 1.2, STEP = 0.02, Z = Array.from({ length: 501 }, (_, i) => -5 + i * STEP);
export const TRUE = Math.log(Z.reduce((s, z) => s + norm(z, 0, 1) * norm(X, f(z), S), 0) * STEP);
export function bound(m: number, s: number) {
  let fit = 0, kl = 0;
  for (const z of Z) { const q = norm(z, m, s); if (q < 1e-12) continue; fit += q * Math.log(norm(X, f(z), S) + 1e-300) * STEP; kl += q * (Math.log(q) - Math.log(norm(z, 0, 1))) * STEP; }
  return { fit, kl, elbo: fit - kl };
}

export function BoundLab() {
  const [m, setM] = useState(-0.4);
  const [s, setS] = useState(0.8);
  const b = bound(m, s), c = cause(X), gap = TRUE - b.elbo, H = 210, low = -9, at = (v: number) => Math.max(0, Math.min(1, (v - low) / (TRUE - low)));
  return (
    <LabBox accent="var(--c-dimred)">
      <Plot h={H} label="Your guess about the hidden number, and the true answer">
        {(w) => { const x = (z: number) => ((z + 2.5) / 5.5) * w, y = (v: number) => H - 26 - v * 118; const zs = Z.filter((z) => z >= -2.5 && z <= 3), P = Array.from({ length: 221 }, (_, i) => -2.5 + i * 0.025); return <>
          <line x1={0} x2={w} y1={H - 26} y2={H - 26} stroke="var(--border-strong)" />
          <path d={`M0 ${H - 26}` + P.map((z) => `L${r2(x(z))} ${r2(y(c.p[Math.max(0, Math.min(240, Math.round((z + 3) / 0.025)))]))}`).join("") + `L${w} ${H - 26}Z`} fill="var(--mark-neural)" opacity={0.35} />
          <path d={`M0 ${H - 26}` + zs.map((z) => `L${r2(x(z))} ${r2(y(norm(z, m, s)))}`).join("") + `L${w} ${H - 26}Z`} fill="var(--lab)" opacity={0.3} stroke="var(--lab)" strokeWidth={2.4} />
          {[-2, -1, 0, 1, 2].map((v) => <text key={v} x={r2(x(v))} y={H - 9} textAnchor="middle" fontSize={12} fill="var(--muted)">{String(v).replace("-", "−")}</text>)}
        </>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 11 }}>Orange: which hidden numbers really are likely, given x = 1.2. Violet: your guess.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="middle of your guess" show={m.toFixed(2).replace("-", "−")} value={m} min={-1.5} max={2} step={0.05} onChange={setM} /><Slider label="its spread" show={s.toFixed(2)} value={s} min={0.1} max={1.5} step={0.05} onChange={setS} /></div>
      <div style={{ position: "relative", height: 42, background: "var(--surface-2)", borderRadius: 11, margin: "18px 0 6px", overflow: "hidden" }}><div style={{ position: "absolute", inset: 0, width: `${r2(at(b.elbo) * 94)}%`, background: "var(--lab)", transition: "width var(--t-2) var(--glide)" }} /><div style={{ position: "absolute", top: 0, bottom: 0, left: `${r2(at(b.elbo) * 94)}%`, width: `${r2(94 - at(b.elbo) * 94)}%`, background: "repeating-linear-gradient(45deg, var(--bad) 0 5px, transparent 5px 10px)", opacity: 0.55, transition: "left var(--t-2) var(--glide), width var(--t-2) var(--glide)" }} /><div style={{ position: "absolute", top: 0, bottom: 0, left: "94%", borderLeft: "3px solid var(--ink)" }} /></div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>Violet: the bound. Striped: what’s missing. Black line: the truth, log p(x).</div>
      <div style={row}><Tile label="how well the guess explains x" value={b.fit.toFixed(2).replace("-", "−")} /><Tile label="minus: how far it is from the bell curve" value={b.kl.toFixed(2)} /><Tile label="the bound" value={b.elbo.toFixed(2).replace("-", "−")} color="var(--lab)" /><Tile label="still missing" value={gap.toFixed(2)} color={gap < 0.12 ? "var(--good)" : "var(--bad)"} note={`the truth is ${TRUE.toFixed(2).replace("-", "−")}`} /></div>
      <div role="status" style={say}>{gap < 0.12 ? "Nearly there. The rest can’t be closed, because the orange hill isn’t quite a bell curve." : s < 0.25 ? "Very sure of itself. If the narrow hill stands even a little beside the right place, it costs a lot." : "Move the middle first, then the spread. The striped part can shrink, but it never turns negative."}</div>
    </LabBox>
  );
}
