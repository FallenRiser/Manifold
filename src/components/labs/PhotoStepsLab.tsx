"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/deskFacts.json";
import { PHOTOS, prepare, read, rows8, top, type Grid } from "@/lib/desk";

// Digits as photos: grey paper, a shadow, a faint pencil. Which pixels are ink? Four ways of deciding, live
// (scripts/desk_cases.py, part "camera", for the 300 photos).

export const CAM = facts.camera as unknown as Record<string, number>;
export const WAYS = ["one threshold for all photos", "one for each photo", "one for each place", "one for each place, specks removed"] as const;
/** the threshold that separates dark and light best (Otsu) */
export function otsu(F: Grid) { const h = new Array(64).fill(0); F.forEach((r) => r.forEach((v) => h[Math.min(63, Math.floor(v * 64))]++)); const n = F.length * F[0].length, all = h.reduce((s, c, i) => s + c * (i + 0.5), 0); let w = 0, m = 0, best = 0, at = 0; h.slice(0, -1).forEach((c, i) => { w += c; m += c * (i + 0.5); if (!w || w === n) return; const b = ((all * w) / n - m) ** 2 / (w * (n - w)); if (b > best) { best = b; at = i; } }); return (at + 0.5) / 64; }
export function blockMean(F: Grid, k: number): Grid { const n = F.length, m = F[0].length, S = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) S[i + 1][j + 1] = F[i][j] + S[i][j + 1] + S[i + 1][j] - S[i][j]; return F.map((r, i) => r.map((_, j) => { const a = Math.max(0, i - k), b = Math.min(n, i + k + 1), c = Math.max(0, j - k), d = Math.min(m, j + k + 1); return (S[b][d] - S[a][d] - S[b][c] + S[a][c]) / ((b - a) * (d - c)); })); }
export function noSpecks(B: boolean[][], least: number) { const n = B.length, m = B[0].length, seen = B.map((r) => r.map(() => false)), out = B.map((r) => [...r]); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (B[i][j] && !seen[i][j]) { const q: [number, number][] = [[i, j]], g: [number, number][] = []; seen[i][j] = true; while (q.length) { const [a, b] = q.pop()!; g.push([a, b]); for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) if (B[u]?.[v] && !seen[u][v]) { seen[u][v] = true; q.push([u, v]); } } if (g.length < least) g.forEach(([a, b]) => { out[a][b] = false; }); } return out; }
export function inkOf(F: Grid, way: number): boolean[][] { const t = way === 0 ? 0.5 : otsu(F), M = way > 1 ? blockMean(F, 10) : null, B = F.map((r, i) => r.map((v, j) => (M ? v < M[i][j] - 0.08 : v < t))); return way === 3 ? noSpecks(B, 7) : B; }

export function PhotoStepsLab() {
  const [k, setK] = useState(0);
  const [i, setI] = useState(0);
  const L = PHOTOS(), F = L[i], B = useMemo(() => inkOf(F, k), [F, k]), g = B.map((r) => r.map((v) => (v ? 1 : 0))), v = prepare(g), q = top(read(v, "office"));
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="which pixels are ink?" value={k} options={WAYS.map((n, j) => [j, n] as const)} onChange={setK} />
      <div style={{ marginTop: 11 }}><Slider label="another photo" show={i + 1} value={i} min={0} max={L.length - 1} step={1} onChange={setI} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: 16, margin: "15px 0" }}>{([["the photo", F], ["what counts as ink", g], ["what the network sees", rows8(v)]] as const).map(([n, p]) => <figure key={n} style={{ margin: 0 }}><Photo grid={p as Grid} max={1} label={n} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{n}</figcaption></figure>)}</div>
      <div style={row}><Tile label="it says" value={q.digit} note={`${pct(q.sure)} sure`} /><Tile label="right, 300 photos" value={pct(CAM[WAYS[k]])} color={CAM[WAYS[k]] > 0.9 ? "var(--good)" : "var(--bad)"} note={`drawn directly: ${pct(CAM["drawn directly"])}`} /></div>
      <div role="status" style={say}>{k === 0 ? "What’s darker than medium grey counts as ink. That includes the shadow." : k === 1 ? "The threshold now suits the photo, but the photo has two halves: a light one and one in shadow." : k === 2 ? "Each place is compared with its surroundings, and the shadow is gone. But look for single white specks far away from the digit: the crop takes them in as well." : "Without the specks, the crop sits. No weight in the network has been changed."}</div>
    </LabBox>
  );
}
