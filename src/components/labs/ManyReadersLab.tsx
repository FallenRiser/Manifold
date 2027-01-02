"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";

// Eight requests of different length, four places on the card. Wait until all four are done, or fill each place as soon as it's free?

export const JOBS = [9, 3, 14, 5, 7, 4, 10, 6], PLACES = 4;
export function plan(how: "wait" | "fill") {
  const out: { job: number; place: number; from: number; to: number }[] = [], free = Array(PLACES).fill(0);
  if (how === "wait") { let t = 0; for (let a = 0; a < JOBS.length; a += PLACES) { const g = JOBS.slice(a, a + PLACES); g.forEach((n, k) => out.push({ job: a + k, place: k, from: t, to: t + n })); t += Math.max(...g); } }
  else JOBS.forEach((n, j) => { const k = free.indexOf(Math.min(...free)); out.push({ job: j, place: k, from: free[k], to: free[k] + n }); free[k] += n; });
  return out;
}
export const end = (p: ReturnType<typeof plan>) => Math.max(...p.map((q) => q.to));
/** gigabytes of keys and values: 2 vectors for each layer, group of heads and word, in 16 bits */
export const notes = (readers: number, words: number, layers = 32, size = 4096, share = 1) => (readers * words * layers * 2 * size * share * 2) / 1e9;
const INK = ["var(--mark-regression)", "var(--mark-data)", "var(--mark-trees)", "var(--mark-neural)", "var(--mark-space)", "color-mix(in srgb, var(--mark-regression) 55%, var(--ink))", "color-mix(in srgb, var(--mark-data) 55%, var(--ink))", "color-mix(in srgb, var(--mark-trees) 55%, var(--ink))"];

export function ManyReadersLab() {
  const [how, setHow] = useState<"wait" | "fill">("wait");
  const [n, setN] = useState(8);
  const [w, setW] = useState(4);
  const p = plan(how), T = end(p), busy = JOBS.reduce((a, b) => a + b, 0) / (T * PLACES), all = end(plan("wait")), gb = notes(n, w * 1000);
  return (
    <LabBox>
      <Choose label="how places are given out" value={how} options={[["wait", "wait until all four are done"], ["fill", "fill each place at once"]] as const} onChange={setHow} />
      <div style={{ display: "grid", gap: 5, margin: "15px 0 6px" }}>
        {Array.from({ length: PLACES }, (_, k) => <div key={k} style={{ position: "relative", height: 34, borderRadius: 8, background: "var(--surface-2)" }}>{p.filter((q) => q.place === k).map((q) => <span key={q.job} style={{ position: "absolute", top: 0, bottom: 0, left: `${((q.from / all) * 100).toFixed(2)}%`, width: `calc(${(((q.to - q.from) / all) * 100).toFixed(2)}% - 2px)`, background: INK[q.job], borderRadius: 7, color: "var(--on-accent, #fff)", fontSize: 12.5, fontWeight: 700, lineHeight: "34px", textAlign: "center", transition: "left var(--t-3) var(--glide)" }}>{q.job + 1}</span>)}</div>)}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>Four places, eight requests. The length of a bar: how many words the answer has.</div>
      <div style={row}><Tile label="all done after" value={`${T} steps`} color={how === "fill" ? "var(--good)" : undefined} /><Tile label="places busy" value={`${Math.round(busy * 100)}%`} /><Tile label="request 2 (three words) is done after" value={`${p[1].to} steps`} note={how === "wait" ? "but its place stays empty until step 14" : "and request 5 moves in"} /></div>
      <div style={{ borderTop: "1px solid var(--border)", margin: "18px 0 14px" }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="readers at the same time" show={n} value={n} min={1} max={64} step={1} onChange={setN} /><Slider label="words in each conversation" show={`${w},000`} value={w} min={1} max={32} step={1} onChange={setW} /></div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="memory for the notes alone" value={`${gb < 10 ? gb.toFixed(1) : Math.round(gb)} GB`} color={gb > 24 ? "var(--bad)" : "var(--good)"} note="32 layers, vectors of 4,096, 16 bits" /><Tile label="if four heads share their keys and values" value={`${notes(n, w * 1000, 32, 4096, 0.25) < 10 ? notes(n, w * 1000, 32, 4096, 0.25).toFixed(1) : Math.round(notes(n, w * 1000, 32, 4096, 0.25))} GB`} /></div>
      <div role="status" style={say}>{how === "wait" ? "Short answers finish early, and their places stand empty. Everybody waits for the longest." : "As soon as somebody is done, the next one moves in. The card is hardly ever idle."}</div>
    </LabBox>
  );
}
