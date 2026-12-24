"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow, Plane, Tags, planeOf, type V } from "@/components/plane";

// How an eigenvector is actually computed: power iteration. Start with any unit vector, multiply by Σ, shorten it
// to length 1 again, and repeat. It swings onto the top eigenvector, because each multiplication stretches most along
// the direction of highest variance. Σ is fixed, so the true direction and its eigenvalue are known exactly.

const S: [V, V] = [[3.0, 1.3], [1.3, 1.2]];
const apply = ([x, y]: V): V => [S[0][0] * x + S[0][1] * y, S[1][0] * x + S[1][1] * y];
const TOP = (S[0][0] + S[1][1]) / 2 + Math.hypot((S[0][0] - S[1][1]) / 2, S[0][1]);
const PC1 = 0.5 * Math.atan2(2 * S[0][1], S[0][0] - S[1][1]);

const p = planeOf([-1.45, 1.45], [-1.3, 1.3], 132);
const dir = (t: number, r = 1): V => [r * Math.cos(t), r * Math.sin(t)];
const V_INK = "var(--mark-dimred)", W_INK = "var(--mark-neural)";

export function PowerIterationLab() {
  const [theta, setTheta] = useState(1.15);                      // where the estimate points
  const [count, setCount] = useState(0);
  const timer = useRef<number | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);

  const step = () => { setTheta((t) => { const w = apply(dir(t)); return Math.atan2(w[1], w[0]); }); setCount((n) => n + 1); };
  const run = () => {
    if (timer.current) return;
    let k = 0;
    timer.current = window.setInterval(() => { step(); if (++k >= 8) stop(); }, 260);
  };
  const start = (t: number) => { stop(); setTheta(t); setCount(0); };

  const v = dir(theta), w = apply(v), height = v[0] * w[0] + v[1] * w[1];     // vᵀΣv, for a v of length 1
  let off = Math.abs((((theta - PC1) * 180) / Math.PI) % 180);                // a line, so between 0 and 90
  if (off > 90) off = 180 - off;
  const drawn: V = [w[0] / TOP, w[1] / TOP];                                 // Σv, scaled so that the longest one just fits

  return (
    <div className="not-prose">
      <Plane p={p} max={370} label={`the estimate v after ${count} steps, ${off.toFixed(1)} degrees away from the true direction`}>
        <circle cx={p.X(0)} cy={p.Y(0)} r={p.u} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
        <Arrow p={p} from={dir(PC1 + Math.PI, 1.12)} to={dir(PC1, 1.12)} ink="var(--ink)" w={1.6} dash head={false} />
        <Arrow p={p} to={drawn} ink={W_INK} w={6} />
        <Arrow p={p} to={v} ink={V_INK} w={3} />
        <Tags p={p} labels={[{ at: dir(PC1, 1.12), text: "PC1", size: 15.5, gap: 8 }, { at: v, text: "v", ink: "var(--c-dimred)", size: 18, gap: 14 }, { at: drawn, from: [drawn[0] + w[1], drawn[1] - w[0]], text: "Σv", ink: "var(--c-neural)", size: 17, gap: 18 }]} />
      </Plane>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center" }}>
        <button className="btn btn-fam" onClick={step}>One step</button>
        <button className="btn" onClick={run}>Eight steps</button>
        <button className="btn" onClick={() => start(Math.random() * Math.PI * 2)}>Random start</button>
        <button className="btn" onClick={() => start(1.15)}>Start over</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13, fontVariantNumeric: "tabular-nums" }}>
        <div><b>{count} {count === 1 ? "step" : "steps"}</b>: {off.toFixed(1)}° away from PC1, the true direction.</div>
        <div><b>vᵀΣv = {height.toFixed(3)}</b>, and the largest eigenvalue is {TOP.toFixed(3)}.</div>
        <div style={{ color: "var(--muted)" }}>Σv is {Math.hypot(...w).toFixed(2)} long before it&rsquo;s shortened to length 1. (It&rsquo;s drawn smaller here.)</div>
      </div>
    </div>
  );
}
