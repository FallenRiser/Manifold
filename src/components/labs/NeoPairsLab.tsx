"use client";

import { useState } from "react";
import D from "@/data/neo/pairs.json";
import { Choose, Plot, r2, say } from "@/components/capstone/neo";

// Every pair of number columns, correlated. On the plain scale one pair is perfect. On a log scale three are.

const SHORT = ["magnitude H", "diameter min", "diameter max", "speed", "miss distance"];
const SCALES = [["raw", "As they come"], ["log", "On a log scale"]] as const;

export function NeoPairsLab() {
  const [scale, setScale] = useState<"raw" | "log">("raw");
  const [at, setAt] = useState<[number, number]>([1, 0]);
  const M = D[scale], [i, j] = at, r = M[i][j];
  const val = (row: number[], c: number) => (scale === "log" && c > 0 ? Math.log10(row[c]) : row[c]);
  const xs = D.points.map((p) => val(p, j)), ys = D.points.map((p) => val(p, i)), span = (v: number[]) => [Math.min(...v), Math.max(...v)];
  const [x0, x1] = span(xs), [y0, y1] = span(ys), same = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2], [4, 3]].filter(([a, b]) => Math.abs(M[a][b]) > 0.9995).length;
  const word = Math.abs(r) > 0.9995 ? "One column in two outfits. Knowing one tells you the other exactly." : Math.abs(r) > 0.5 ? "Related, but each still says something the other doesn't." : "Mostly separate information.";

  return (
    <div className="not-prose">
      <Choose label="Scale" options={SCALES} value={scale} onChange={setScale} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 14, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 290px", minWidth: 0, display: "grid", gridTemplateColumns: "minmax(74px, auto) repeat(4, minmax(0, 1fr))", gap: 4, alignItems: "center" }}>
          {[1, 2, 3, 4].map((a) => [
            <span key={`n${a}`} style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "right", paddingRight: 5, lineHeight: 1.2 }}>{SHORT[a]}</span>,
            ...[0, 1, 2, 3].map((b) => {
              if (b >= a) return <span key={`${a}${b}`} />;
              const v = M[a][b], s = Math.abs(v), on = a === i && b === j;
              return <button key={`${a}${b}`} aria-pressed={on} aria-label={`${SHORT[a]} and ${SHORT[b]}: ${v.toFixed(2)}`} onClick={() => setAt([a, b])} style={{ height: 46, borderRadius: 10, fontSize: 13, fontWeight: 650, cursor: "pointer", fontVariantNumeric: "tabular-nums", background: s > 0.9995 ? "var(--mark-neural)" : `color-mix(in oklab, var(--mark-space) ${Math.round(s * 45)}%, var(--surface-2))`, color: s > 0.9995 ? "var(--on-neural)" : "var(--ink)", outline: on ? "2.5px solid var(--ink)" : "none", outlineOffset: -1, transition: "background-color var(--t-3)" }}>{v.toFixed(2).replace("-", "−")}</button>;
            }),
          ])}
          <span />{["H", "min", "max", "speed"].map((s) => <span key={s} style={{ fontSize: 12, color: "var(--muted)", textAlign: "center", lineHeight: 1.2 }}>{s}</span>)}
        </div>
        <Plot h={236} style={{ flex: "1 1 270px" }} label={`${SHORT[i]} against ${SHORT[j]}, correlation ${r.toFixed(3)}`}>
          {(w) => (
            <>
              <rect x={26} y={4} width={Math.max(0, w - 30)} height={204} rx={8} fill="var(--canvas)" stroke="var(--border)" />
              {xs.map((x, k) => <circle key={k} cx={r2(34 + ((x - x0) / (x1 - x0)) * (w - 46))} cy={r2(200 - ((ys[k] - y0) / (y1 - y0)) * 188)} r={3.2} fill={Math.abs(r) > 0.9995 ? "var(--mark-neural)" : "var(--mark-space)"} opacity={0.75} />)}
              <text x={w / 2} y={227} textAnchor="middle" fontSize={13} fill="var(--muted)">{SHORT[j]}{scale === "log" && j > 0 ? " (log)" : ""}</text>
              <text x={14} y={106} textAnchor="middle" fontSize={13} fill="var(--muted)" transform="rotate(-90 14 106)">{SHORT[i]}{scale === "log" ? " (log)" : ""}</text>
            </>
          )}
        </Plot>
      </div>
      <div role="status" style={say}><b>{SHORT[i]} and {SHORT[j]}: {r.toFixed(3).replace("-", "−")}.</b> {word} Perfect pairs on this scale: <b>{same}</b> of 10.</div>
    </div>
  );
}
