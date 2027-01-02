"use client";

import { useMemo, useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { DrawPad } from "@/components/DrawPad";
import { DESK, rasterise, read, rows8, SAMPLE, STEPS, top, type Stroke } from "@/lib/desk";

// The first day. On the left, a digit from the desk, on the right, one that the reader draws. The same network reads both, live.
// `all` also lets the reader choose how the drawing is prepared.

export const verdictOf = (s: Stroke[], step: number, who: "desk" | "office" = "desk") => { const v = STEPS[step].f(rasterise(s)); return { v, ...top(read(v, who)), all: read(v, who) }; };

export function FirstDayLab({ all = false }: { all?: boolean }) {
  const [s, setS] = useState<Stroke[]>(SAMPLE[7]);
  const [k, setK] = useState(0);
  const [i, setI] = useState(21);
  const D = DESK(), d = D[i], desk = top(read(d.v)), q = useMemo(() => (s.length ? verdictOf(s, k) : null), [s, k]), best = q ? Math.max(...q.all) : 1;
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 22 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 7 }}>From the test on the desk</div>
          <div style={{ maxWidth: 190 }}><Photo grid={rows8(d.v)} max={1} label={`a ${d.y} from the test set`} /></div>
          <div style={{ fontSize: 15, margin: "9px 0" }}>It says <b style={{ color: desk.digit === d.y ? "var(--good)" : "var(--bad)" }}>{desk.digit}</b>, {pct(desk.sure)} sure.</div>
          <button className="pick" onClick={() => setI((i + 7) % D.length)} style={{ background: "var(--surface-2)" }}>another one</button>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 7 }}>From you, on the first day</div>
          <div style={{ maxWidth: 190 }}><DrawPad strokes={s} onChange={setS} label="a field for writing a digit" /></div>
          <div style={{ fontSize: 15, margin: "9px 0" }}>{q ? <>It says <b>{q.digit}</b>, {pct(q.sure)} sure.</> : "Write a digit."}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}><button className="pick" onClick={() => setS([])} style={{ background: "var(--surface-2)" }}>wipe it clean</button>{[1, 4, 7].map((c) => <button key={c} className="pick" onClick={() => setS(SAMPLE[c])} style={{ background: "var(--surface-2)" }}>a {c}</button>)}</div>
        </div>
        {all && q && <div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 7 }}>What the network gets to see</div>
          <div style={{ maxWidth: 190 }}><Photo grid={rows8(q.v)} max={1} label="the drawing as 8 by 8 numbers" /></div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 9 }}>8 by 8 numbers, white is ink</div>
        </div>}
      </div>
      {all && <div className="picks" role="group" aria-label="how the drawing is prepared" style={{ marginTop: 16 }}>{STEPS.map((t, j) => <button key={t.key} className={`pick${k === j ? " on" : ""}`} aria-pressed={k === j} onClick={() => setK(j)} style={{ ["--ask" as string]: "var(--lab)", ...(k === j ? {} : { background: "var(--surface-2)" }) }}>{t.name}</button>)}</div>}
      {q && <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 5, alignItems: "end", height: 86, marginTop: 17 }}>{q.all.map((v, c) => <div key={c} style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", textAlign: "center", fontSize: 13 }}><span style={{ height: `${Math.max(2, Math.round(v * 620) / 10)}px`, background: v === best ? "var(--lab)" : "var(--border-strong)", borderRadius: 4, transition: "height var(--t-2) var(--glide)" }} />{c}</div>)}</div>}
      <div style={{ ...row, marginTop: 13 }}><Tile label="right on the desk" value="93%" note="digits of writers it never saw" /><Tile label="your drawing" value={q ? String(q.digit) : "nothing"} note={q ? `${pct(q.sure)} sure` : undefined} /></div>
      <div role="status" style={say}>{!q ? "The network is waiting for your digit." : k === 0 ? "It’s the same network on both sides, with the same weights. Try a few digits, small and large, in the middle and at the edge." : k === 3 ? "All the steps are in place. Now it only fails on handwriting that it really doesn’t know." : "Compare the grid with one from the desk. What still looks different?"}</div>
    </LabBox>
  );
}
