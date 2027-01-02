"use client";

import { useEffect, useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, doIt, row, say, r2 } from "@/components/labKit";
import data from "@/data/more/film_boxes.json";

// Sixty pictures of four moving things, seen by a detector that misses some. Three ways to give each thing a name that lasts
// (scripts/more_cases.py, part "film_boxes").
type Box = [number, number, number, number, number];
const D = data as unknown as { film: Box[][]; ways: Record<string, { names: number; changes: number; tags: number[][] }>; seen: number };
const W = Object.keys(D.ways), INK = ["var(--mark-space)", "var(--mark-data)", "var(--mark-trees)", "var(--mark-neural)", "var(--mark-rl)", "var(--mark-regression)", "var(--mark-clustering)", "var(--mark-metrics)", "var(--bad)", "var(--ink)"];
const TOLD: Record<string, string> = {
  [W[0]]: "A thing that isn’t seen for a single picture comes back under a new name.",
  [W[1]]: "Short gaps are bridged. But where two of them cross, the names get mixed up: the last place of one is now the place of the other.",
  [W[2]]: "Each one is expected where it was heading. So it’s found again behind another one, and all four keep their names.",
};
export function FilmTagsLab() {
  const [k, setK] = useState(W[0]), [t, setT] = useState(0), [play, setPlay] = useState(false), q = D.ways[k];
  useEffect(() => { if (!play) return; const h = setInterval(() => setT((v) => { if (v >= D.film.length - 1) { setPlay(false); return v; } return v + 1; }), 130); return () => clearInterval(h); }, [play]);
  const used = new Set(q.tags.slice(0, t + 1).flat()).size;
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="how names are given" value={k} options={W.map((w) => [w, w] as const)} onChange={setK} />
      <div style={{ ...row, alignItems: "center", margin: "12px 0" }}><button type="button" style={doIt} onClick={() => { if (t >= D.film.length - 1) setT(0); setPlay(!play); }}>{play ? "Stop" : "Play"}</button><Slider label="picture" show={`${t + 1} of ${D.film.length}`} value={t} min={0} max={D.film.length - 1} step={1} onChange={(v) => { setPlay(false); setT(v); }} /></div>
      <Plot h={270} label={`Picture ${t + 1}: ${D.film[t].length} boxes with their names`}>{(w) => {
        const s = Math.min(w / 66, 270 / 50), x = (v: number) => (w - 66 * s) / 2 + (v + 5) * s, y = (v: number) => (v + 2) * s;
        return (
          <>
            <rect x={r2(x(-5))} y={0} width={r2(66 * s)} height={r2(50 * s)} rx={12} fill="var(--canvas)" stroke="var(--border-strong)" />
            {D.film.slice(Math.max(0, t - 14), t).map((F, a) => F.map((b, j) => <circle key={`${a} ${j}`} cx={r2(x((b[0] + b[2]) / 2))} cy={r2(y((b[1] + b[3]) / 2))} r={2.2} fill={INK[q.tags[Math.max(0, t - 14) + a][j] % INK.length]} opacity={0.5} />))}
            {D.film[t].map((b, j) => { const id = q.tags[t][j], c = INK[id % INK.length]; return <g key={j}><rect x={r2(x(b[0]))} y={r2(y(b[1]))} width={r2((b[2] - b[0]) * s)} height={r2((b[3] - b[1]) * s)} rx={5} fill={c} fillOpacity={0.16} stroke={c} strokeWidth={2.6} /><rect x={r2(x(b[0]))} y={r2(y(b[1]))} width={26} height={20} rx={5} fill={c} /><text x={r2(x(b[0]) + 13)} y={r2(y(b[1]) + 15)} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--canvas)">{id + 1}</text></g>; })}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="names used so far" value={used} note="there are four things" color={used > 4 ? "var(--bad)" : "var(--good)"} /><Tile label="over the whole film" value={`${q.names} names`} /><Tile label="a thing got another name" value={`${q.changes}×`} color={q.changes ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{TOLD[k]}</div>
    </LabBox>
  );
}
