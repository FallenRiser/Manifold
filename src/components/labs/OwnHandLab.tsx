"use client";

import { useEffect, useMemo, useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { DrawPad } from "@/components/DrawPad";
import { loadDrawings, rasterise, read, saveDrawings, STEPS, top, type Drawing, type Stroke } from "@/lib/desk";

// The reader's own test set. Twenty digits, asked for in a mixed order, kept only in this browser. Each one is read in four ways of
// preparing it by the first network, and by the repaired one.

export const ORDER = [7, 1, 4, 9, 2, 6, 0, 3, 8, 5, 4, 7, 6, 1, 9, 0, 5, 8, 2, 3];
export function scoreAll(D: Drawing[]) { const P = D.map((d) => rasterise(d.s)); return { steps: STEPS.map((t) => D.filter((d, i) => top(read(t.f(P[i]))).digit === d.y).length), office: D.map((d, i) => top(read(STEPS[3].f(P[i]), "office"))) }; }

export function OwnHandLab() {
  const [D, setD] = useState<Drawing[]>([]);
  const [s, setS] = useState<Stroke[]>([]);
  useEffect(() => { setD(loadDrawings()); }, []);
  const next = ORDER[D.length % 20], q = useMemo(() => scoreAll(D), [D]), n = D.length, good = q.office.filter((v, i) => v.digit === D[i].y).length;
  const keep = (L: Drawing[]) => { setD(L); saveDrawings(L); };
  const bars: [string, number][] = [...STEPS.map((t, i) => [t.name, q.steps[i]] as [string, number]), ["and learned 100 drawings", good]];
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
        <div style={{ width: 210, margin: "0 auto" }}>
          <div style={{ fontSize: 16, marginBottom: 7 }}>Please write a <b style={{ fontSize: 22 }}>{next}</b></div>
          <DrawPad strokes={s} onChange={setS} label={`a field for writing a ${next}`} hint={`your usual ${next}`} />
          <div style={{ display: "flex", gap: 7, marginTop: 9 }}><button className="pick on" disabled={!s.length} onClick={() => { keep([...D, { s, y: next }]); setS([]); }} style={{ ["--ask" as string]: "var(--lab)" }}>keep it</button><button className="pick" disabled={!s.length} onClick={() => setS([])} style={{ background: "var(--surface-2)" }}>wipe</button></div>
        </div>
        <div style={{ flex: "1 1 290px" }}>
          <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 9 }}>Your drawer: {n} digit{n === 1 ? "" : "s"}. They stay in this browser, and nobody else gets to see them.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(43px, 1fr))", gap: 6, minHeight: 50 }}>{D.map((d, i) => <button key={i} onClick={() => keep(D.filter((_, j) => j !== i))} title="take it out" aria-label={`take out this ${d.y}, read as ${q.office[i].digit}`} style={{ border: `2.5px solid ${q.office[i].digit === d.y ? "var(--good)" : "var(--bad)"}`, borderRadius: 8, padding: 0, background: "var(--po-paper)", cursor: "pointer" }}><svg viewBox="0 0 160 160" style={{ display: "block", width: "100%" }}>{d.s.map((t, j) => <path key={j} d={t.map(([x, y], k) => `${k ? "L" : "M"}${(x * 160).toFixed(0)} ${(y * 160).toFixed(0)}`).join("")} fill="none" stroke="var(--po-ink)" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />)}</svg></button>)}</div>
          <div style={{ display: "grid", gap: 6, marginTop: 15 }}>{bars.map(([name, v], i) => <div key={name} style={{ display: "grid", gridTemplateColumns: "minmax(0, 12em) 1fr 4em", gap: 10, alignItems: "center", fontSize: 13.5 }}><span style={{ textAlign: "right" }}>{name}</span><span style={{ height: 18, borderRadius: 6, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: n ? 2 : 0, width: n ? pct(v / n, 1) : 0, borderRadius: 6, background: i === 4 ? "var(--good)" : "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></span><b>{v} of {n}</b></div>)}</div>
        </div>
      </div>
      <div style={{ ...row, marginTop: 15 }}><Tile label="read rightly by the repaired network" value={n ? pct(good / n) : "still empty"} /><Tile label="simulated writers, for comparison" value="98%" /></div>
      <div role="status" style={say}>{n === 0 ? "Write quickly, as on an envelope, not as neatly as you can." : n < 10 ? `${n} so far. With fewer than ten, a single digit moves the result by a lot.` : n < 20 ? "A first impression. Fill the drawer up to twenty." : "Twenty digits from a hand that nobody has simulated. This is the most honest test on the whole page. Tap a digit to take it out."}</div>
      {n > 0 && <button className="pick" onClick={() => keep([])} style={{ background: "var(--surface-2)", marginTop: 11 }}>empty the drawer</button>}
    </LabBox>
  );
}
