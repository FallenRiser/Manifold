"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { outSize } from "@/lib/convo";

// One row of pixels, a window that walks over it, extra pixels at the ends and longer steps: how many results come out?

export function WindowSizeLab() {
  const [n, setN] = useState(10);
  const [k, setK] = useState(3);
  const [p, setP] = useState(0);
  const [s, setS] = useState(1);
  const [at, setAt] = useState(0);
  const m = outSize(n, k, p, s), i = Math.min(at, Math.max(0, m - 1)), all = n + 2 * p, used = (m - 1) * s + k, H = 104;
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="pixels in the row, n" show={n} value={n} min={5} max={16} step={1} onChange={setN} />
        <Slider label="size of the window, k" show={k} value={k} min={1} max={5} step={1} onChange={setK} />
        <Slider label="extra pixels on each side, p" show={p} value={p} min={0} max={3} step={1} onChange={setP} />
        <Slider label="step, s" show={s} value={s} min={1} max={4} step={1} onChange={setS} />
      </div>
      <Plot h={H} label="The row, the window and the results" style={{ marginTop: 14 }}>
        {(w) => {
          const c = Math.min(38, (w - 4) / all), l = (w - c * all) / 2, x = (j: number) => l + j * c;
          return (
            <>
              {Array.from({ length: all }, (_, j) => { const real = j >= p && j < p + n, on = j >= i * s && j < i * s + k; return <rect key={j} x={r2(x(j) + 1.5)} y={62} width={r2(c - 3)} height={34} rx={5} fill={on ? "color-mix(in srgb, var(--mark-neural) 45%, var(--surface))" : real ? "color-mix(in srgb, var(--ink) 24%, var(--surface))" : "var(--surface)"} stroke={real ? "var(--border-strong)" : "var(--muted)"} strokeDasharray={real ? undefined : "3 3"} opacity={j >= used ? 0.45 : 1} />; })}
              {Array.from({ length: m }, (_, j) => <rect key={j} x={r2(x(j * s + (k - 1) / 2) + 3)} y={8} width={r2(c - 6)} height={24} rx={5} fill={j === i ? "var(--lab)" : "color-mix(in srgb, var(--lab) 30%, var(--surface))"} />)}
              <path d={`M${r2(x(i * s) + 2)} 60 L${r2(x(i * s + (k - 1) / 2) + c / 2)} 34 L${r2(x(i * s + k) - 2)} 60`} fill="none" stroke="var(--mark-neural)" strokeWidth={2} />
            </>
          );
        }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", margin: "2px 0 10px" }}>Below: the pixels, with added zeros dashed. Above: one result for each place of the window.</div>
      <Slider label="place of the window" show={`${i + 1} of ${m}`} value={i} min={0} max={Math.max(1, m - 1)} step={1} onChange={setAt} />
      <div style={{ ...row, marginTop: 10 }}><Tile label="results" value={m} color="var(--lab)" note={`(${n} + 2·${p} − ${k}) : ${s}, rounded down, + 1`} /><Tile label="for a square picture" value={`${m} × ${m}`} note={`from ${n} × ${n}`} /><Tile label="pixels never looked at" value={Math.max(0, all - used)} color={all > used ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{m === n ? "As many results as pixels: the size is kept." : all > used ? "The last step no longer fits, so the pixels at the end are left out." : m < n ? `The row got ${n - m} shorter.` : "Longer than before. That’s more padding than the window needs."}</div>
    </LabBox>
  );
}
