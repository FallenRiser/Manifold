"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";

// The same layer three times: every weight free, only near pixels, and the same weights at every place. As one matrix from
// 10 pixels to 10 results.

const N = 10, INKS = ["var(--lab)", "var(--mark-neural)", "var(--mark-trees)", "var(--mark-data)", "var(--mark-space)"];
export type Kind = "all" | "near" | "shared";
export const free = (kind: Kind, k: number, n = N) => { const p = (k - 1) / 2; let c = 0; if (kind === "all") return n * n; if (kind === "shared") return k; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Math.abs(i - j) <= p) c++; return c; };

export function BigMatrixLab() {
  const [kind, setKind] = useState<Kind>("all");
  const [k, setK] = useState(3);
  const [at, setAt] = useState(4);
  const p = (k - 1) / 2, f = free(kind, k);
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="kind of layer" value={kind} options={[["all", "plain layer"], ["near", "only near pixels"], ["shared", "near, and the same everywhere"]] as const} onChange={setKind} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}><Slider label="size of the window" show={k} value={k} min={1} max={5} step={2} onChange={setK} disabled={kind === "all"} /><Slider label="look at result number" show={at + 1} value={at} min={0} max={N - 1} step={1} onChange={setAt} /></div>
      <div role="img" aria-label={`a matrix of 10 by 10 with ${f} free weights`} style={{ display: "grid", gridTemplateColumns: `repeat(${N}, 1fr)`, gap: 3, maxWidth: 380, margin: "16px auto" }}>
        {Array.from({ length: N * N }, (_, q) => { const i = Math.floor(q / N), j = q % N, on = kind === "all" || Math.abs(i - j) <= p, ink = kind === "shared" ? INKS[j - i + p] : "var(--ink)"; return <span key={q} style={{ aspectRatio: "1", borderRadius: 4, background: on ? `color-mix(in srgb, ${ink} ${kind === "shared" ? 72 : 22 + ((i * 7 + j * 13) % 9) * 6}%, var(--surface))` : "var(--surface-2)", outline: i === at ? "2px solid var(--mark-neural)" : undefined, outlineOffset: -1, transition: "background var(--t-2) var(--glide)" }} />; })}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginBottom: 12 }}>row: one result. Column: one pixel. Grey: weight 0{kind === "shared" ? ". Same colour: the very same weight" : ""}</div>
      <div style={row}><Tile label="weights to learn, 10 pixels" value={f} color="var(--lab)" /><Tile label="the same for a picture of 224 by 224" value={kind === "all" ? "2.5 billion" : kind === "near" ? `${((50176 * k * k) / 1e6).toFixed(2)} million` : k * k} note="one map in, one map out" /></div>
      <div role="status" style={say}>{kind === "all" ? "Every pixel may influence every result, each with a weight of its own." : kind === "near" ? "First promise: what belongs together lies close together. Most weights become 0." : "Second promise: what’s worth finding here is worth finding there. All places share the same few weights."}</div>
    </LabBox>
  );
}
