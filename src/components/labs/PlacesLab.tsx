"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, r2, signed } from "@/components/labKit";
import { TrayPicture } from "@/components/trayDraw";
import { trays } from "@/lib/trays";

// The last map of the network has 8 by 8 places. Each one stands for 4 by 4 pixels and is asked: is the middle of a thing near you?
// Tap a place and see what it has to answer.

const CELL = 4, G = 8;
/** what place (row, column) should answer: nothing, or the shift to the middle and the size of the thing */
export function answer(true_: number[][], r: number, c: number) {
  const x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;
  const t = true_.find((b) => Math.abs((b[0] + b[2]) / 2 - x) < CELL && Math.abs((b[1] + b[3]) / 2 - y) < CELL);
  return t ? { t, dx: ((t[0] + t[2]) / 2 - x) / CELL, dy: ((t[1] + t[3]) / 2 - y) / CELL, w: Math.log((t[2] - t[0]) / 10), h: Math.log((t[3] - t[1]) / 10) } : null;
}

export function PlacesLab() {
  const [i, setI] = useState(0);
  const [at, setAt] = useState<[number, number] | null>(null);
  const t = trays("spread out")[i], all = Array.from({ length: G * G }, (_, k) => answer(t.true, Math.floor(k / G), k % G)), on = all.filter(Boolean).length, [r, c] = at ?? [Math.floor(all.findIndex(Boolean) / G), all.findIndex(Boolean) % G], a = answer(t.true, r, c);
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
        <div style={{ flex: "1 1 250px", maxWidth: 340, margin: "0 auto" }}>
          <TrayPicture px={t.px} label="a tray with a grid of 8 by 8 places" boxes={a ? [{ b: a.t, ink: "var(--good)" }] : []}>
            {all.map((q, k) => { const y = Math.floor(k / G), x = k % G, here = y === r && x === c; return <rect key={k} x={x * CELL + 0.1} y={y * CELL + 0.1} width={CELL - 0.2} height={CELL - 0.2} fill={here ? "var(--mark-neural)" : "var(--mark-data)"} fillOpacity={here ? 0.5 : q ? 0.28 : 0.001} stroke="#fff" strokeOpacity={0.18} strokeWidth={0.1} pointerEvents="all" onClick={() => setAt([y, x])} style={{ cursor: "pointer" }} />; })}
          </TrayPicture>
        </div>
        <div style={{ flex: "1 1 250px" }}>
          <Slider label="another tray" show={i + 1} value={i} min={0} max={trays("spread out").length - 1} step={1} onChange={(v) => { setI(v); setAt(null); }} />
          <Slider label="row" show={r + 1} value={r} min={0} max={G - 1} step={1} onChange={(v) => setAt([v, c])} />
          <Slider label="column" show={c + 1} value={c} min={0} max={G - 1} step={1} onChange={(v) => setAt([r, v])} />
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 14px", fontSize: 14.5, marginTop: 13, fontVariantNumeric: "tabular-nums" }}>{([["is there something?", a ? "1" : "0"], ["shift to its middle", a ? `${signed(a.dx, 2, true)}, ${signed(a.dy, 2, true)} places` : "(doesn’t matter)"], ["width, height", a ? `${signed(a.w, 2, true)}, ${signed(a.h, 2, true)} (as a logarithm)` : "(doesn’t matter)"], ["which digit?", a ? String(a.t[4]) : "(doesn’t matter)"]] as const).map(([k, v]) => <div key={k} style={{ display: "contents" }}><span style={{ color: "var(--muted)" }}>{k}</span><b>{v}</b></div>)}</div>
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="places that have to report something" value={`${on} of ${G * G}`} /><Tile label="numbers per place" value="15" note="1 + 4 + 10" /><Tile label="numbers for the whole tray" value={r2(15 * G * G)} note="worked out in one pass" /></div>
      <div role="status" style={say}>{a ? `This place lies near the middle of a ${a.t[4]}. It has to report it, and say in which direction the middle lies and how large the box is.` : "No middle is near this place. Its only task is to say 0. What it says about boxes and digits isn’t counted."}</div>
    </LabBox>
  );
}
