"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct, r2 } from "@/components/labKit";
import { mulberry32, normal } from "@/lib/fit";
import { soft } from "@/lib/attend";

// One random query and sixteen random keys, nothing learned. How uneven are the weights, and how much slope is left?

const SIZES = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
export function trial(d: number, root: boolean, seed: number) {
  const r = mulberry32(seed * 101 + d), q = Array.from({ length: d }, () => normal(r)), z = Array.from({ length: 16 }, () => { let s = 0; for (let i = 0; i < d; i++) s += q[i] * normal(r); return root ? s / Math.sqrt(d) : s; });
  return soft(z);
}
export const typical = (d: number, root: boolean, n = 60) => { let top = 0, slope = 0; for (let k = 1; k <= n; k++) { const w = trial(d, root, k); top += Math.max(...w); slope += w.reduce((s, a) => s + a * (1 - a), 0) / 16; } return { top: top / n, slope: slope / n }; };

export function RootScaleLab() {
  const [i, setI] = useState(8);
  const [root, setRoot] = useState<"no" | "yes">("no");
  const [seed, setSeed] = useState(1);
  const d = SIZES[i], w = trial(d, root === "yes", seed), t = useMemo(() => typical(d, root === "yes"), [d, root]);
  return (
    <LabBox>
      <Choose label="scaling" value={root} options={[["no", "raw scores"], ["yes", "divided by √d"]] as const} onChange={setRoot} />
      <div style={{ marginTop: 12 }}><Slider label="numbers in each vector, d" show={d} value={i} min={0} max={SIZES.length - 1} step={1} onChange={setI} /></div>
      <div aria-label="sixteen weights" style={{ display: "grid", gridTemplateColumns: "repeat(16, 1fr)", gap: 4, alignItems: "end", height: 130, margin: "14px 0 4px", borderBottom: "2px solid var(--border-strong)" }}>
        {w.map((v, k) => <span key={k} title={pct(v, 1)} style={{ height: `${r2(Math.max(1, v * 100))}%`, background: v > 0.5 ? "var(--mark-neural)" : "var(--lab)", borderRadius: "4px 4px 0 0", transition: "height var(--t-2) var(--glide)" }} />)}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>the weights of 16 words with random keys (the full height is 100%)</div>
      <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setSeed(seed + 1)}>other random numbers</button>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="the largest weight, typically" value={pct(t.top)} color={t.top > 0.6 ? "var(--bad)" : undefined} note="mean of 60 tries" />
        <Tile label="slope left for learning" value={t.slope.toFixed(4)} color={t.slope < 0.02 ? "var(--bad)" : "var(--good)"} note="an even split would have 0.0586" />
      </div>
      <div role="status" style={say}>{t.top > 0.6 ? "Nothing has been learned, and yet one word takes nearly everything, by chance. The slope that could change its mind is almost gone." : "Every word gets a share, so every word can still turn out to matter."}</div>
    </LabBox>
  );
}
