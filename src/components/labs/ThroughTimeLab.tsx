"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, signed } from "@/components/labKit";
import { oneUnit } from "@/lib/recur";

// One unit reads five words and is told at the end what it should have said. The table goes back through time and adds up
// what every step has to say about the one weight u.

export const XS = [1, 0, -1, 0, 1], WANT = 1;
export function lesson(w: number, u: number) {
  const h = oneUnit(XS, w, u), T = XS.length, at: { h: number; d: number; du: number; dw: number }[] = [];
  let d = h[T] - WANT;                                  // slope of half the squared error at the last state
  for (let t = T; t >= 1; t--) { const inside = d * (1 - h[t] ** 2); at.unshift({ h: h[t], d, du: inside * h[t - 1], dw: inside * XS[t - 1] }); d = inside * u; }
  return { at, du: at.reduce((a, s) => a + s.du, 0), dw: at.reduce((a, s) => a + s.dw, 0), loss: (h[T] - WANT) ** 2 / 2 };
}

export function ThroughTimeLab() {
  const [w, setW] = useState(0.5);
  const [u, setU] = useState(0.8);
  const L = lesson(w, u), top = Math.max(...L.at.map((s) => Math.abs(s.du)), 1e-9), step = 1e-4, nudge = (lesson(w, u + step).loss - lesson(w, u - step).loss) / (2 * step);
  const c: React.CSSProperties = { textAlign: "right", paddingRight: 9, fontVariantNumeric: "tabular-nums" };
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="weight of the new word, w" show={w.toFixed(1)} value={w} min={0} max={3} step={0.1} onChange={setW} />
        <Slider label="weight of its own memory, u" show={u.toFixed(1)} value={u} min={0} max={3} step={0.1} onChange={setU} />
      </div>
      <div className="rowtable" style={{ marginTop: 12 }}>
        <table aria-label="Five steps, forwards and backwards">
          <thead><tr><th scope="col">step</th><th scope="col" style={c}>comes in</th><th scope="col" style={c}>state →</th><th scope="col" style={c}>← slope</th><th scope="col" style={{ minWidth: 118 }}>adds to the slope of u</th></tr></thead>
          <tbody>
            {L.at.map((s, i) => (
              <tr key={i}>
                <th scope="row">{i + 1}</th><td style={c}>{signed(XS[i], 0, true)}</td><td style={c}>{signed(s.h, 3)}</td><td style={c}>{signed(s.d, 3)}</td>
                <td><span style={{ display: "grid", gridTemplateColumns: "56px minmax(0,1fr)", alignItems: "center", gap: 8 }}><span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{signed(s.du, 4)}</span><span style={{ height: 11, borderRadius: 4, width: `${Math.max(2, (Math.abs(s.du) / top) * 100).toFixed(1)}%`, background: "var(--lab)", opacity: 0.85, transition: "width var(--t-2) var(--glide)" }} /></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="slope of u, added up" value={signed(L.du, 4)} />
        <Tile label="the same by nudging u" value={signed(nudge, 4)} note="a tiny change, two losses" />
        <Tile label="slope of w" value={signed(L.dw, 4)} />
        <Tile label="loss" value={L.loss.toFixed(3)} note="the answer should be +1" />
      </div>
      <div role="status" style={say}>{u === 0 ? "With u = 0 the slope stops at the last step. Nothing earlier is told anything." : Math.abs(L.at[0].d) < 0.02 * Math.abs(L.at[4].d) ? "Hardly anything reaches the first word. It decided the note, and it learns nothing." : "Read the slope from the bottom up. At each step back it’s multiplied by u and by the slope of tanh."}</div>
    </LabBox>
  );
}
