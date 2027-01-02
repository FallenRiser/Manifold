"use client";

import { useMemo, useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { DrawPad } from "@/components/DrawPad";
import facts from "@/data/deskFacts.json";
import { nearestKnown, prepare, rasterise, read, rows8, top, type Stroke } from "@/lib/desk";

// Write anything at all. The repaired networks have to choose a digit. A second, very simple guard asks something else: does this
// resemble any digit that I know?

const GO: [string, Stroke[]][] = [["a K", [[[0.36, 0.25], [0.36, 0.76]], [[0.66, 0.25], [0.36, 0.53], [0.67, 0.76]]]], ["a scribble", [[[0.25, 0.4], [0.7, 0.32], [0.33, 0.6], [0.72, 0.55], [0.3, 0.75], [0.62, 0.72], [0.45, 0.3], [0.68, 0.68]]]], ["a cross", [[[0.3, 0.3], [0.7, 0.7]], [[0.7, 0.3], [0.3, 0.7]]]], ["a real 3", [[[0.38, 0.3], [0.5, 0.25], [0.6, 0.34], [0.5, 0.47], [0.62, 0.6], [0.52, 0.74], [0.37, 0.68]]]]];
export const LIMIT = (facts.nothing as unknown as { "real digits": { "farther than": number } })["real digits"]["farther than"];
export const judge = (s: Stroke[]) => { const v = prepare(rasterise(s)); return { v, ...top(read(v, "office")), far: nearestKnown(v) }; };

export function NotADigitLab() {
  const [s, setS] = useState<Stroke[]>(GO[0][1]);
  const q = useMemo(() => (s.length ? judge(s) : null), [s]), odd = q ? q.far.d > LIMIT : false;
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 20 }}>
        <div><div style={{ fontSize: 14, marginBottom: 7 }}>Write anything</div><DrawPad strokes={s} onChange={setS} label="a field for writing anything" /><div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 9 }}><button className="pick" onClick={() => setS([])} style={{ background: "var(--surface-2)" }}>wipe</button>{GO.map(([n, t]) => <button key={n} className="pick" onClick={() => setS(t)} style={{ background: "var(--surface-2)" }}>{n}</button>)}</div></div>
        {q && <div><div style={{ fontSize: 14, marginBottom: 7 }}>What the network sees</div><Photo grid={rows8(q.v)} max={1} label="as 8 by 8 numbers" /></div>}
        {q && <div><div style={{ fontSize: 14, marginBottom: 7 }}>The most similar digit it knows</div><Photo grid={rows8(q.far.v)} max={1} label="the nearest digit from training" /></div>}
      </div>
      {q && <div style={{ ...row, marginTop: 15 }}><Tile label="the network says" value={q.digit} note={`${pct(q.sure)} sure`} color={odd && q.sure > 0.9 ? "var(--bad)" : undefined} /><Tile label="distance to the most similar digit" value={q.far.d.toFixed(2)} note={`95% of real digits are under ${LIMIT.toFixed(2)}`} color={odd ? "var(--bad)" : "var(--good)"} /><Tile label="so the letter goes" value={odd ? "to a person" : q.sure < 0.8 ? "to a person" : `on, as a ${q.digit}`} /></div>}
      <div role="status" style={say}>{!q ? "The field is empty. That’s worth a rule of its own: without ink, there’s nothing to ask the network." : odd ? "The guard says: I’ve never seen anything like this. What the network thinks of it no longer matters." : "This resembles something known, so the network may answer."}</div>
    </LabBox>
  );
}
