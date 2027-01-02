"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, row, say, r2 } from "@/components/labKit";

// Two heads have brought home two numbers, each 0 (even) or 1 (odd). Are they of the same kind? With one weighted sum you
// draw one straight line. With a bend in between, two lines, and that settles it.

export const PTS = [[0, 0], [0, 1], [1, 0], [1, 1]] as const, SAME = [true, false, false, true];
export const lineRight = (turn: number, shift: number) => { const a = (turn * Math.PI) / 180, side = PTS.map(([x, y]) => Math.cos(a) * (x - 0.5) + Math.sin(a) * (y - 0.5) > shift), n = side.filter((s, i) => s === SAME[i]).length; return Math.max(n, 4 - n); };

export function ParityLab() {
  const [how, setHow] = useState<"line" | "bend">("line");
  const [turn, setTurn] = useState(45);
  const [shift, setShift] = useState(0.3);
  const H = 290, ok = how === "bend" ? 4 : lineRight(turn, shift);
  return (
    <LabBox>
      <Choose label="what comes after the heads" value={how} options={[["line", "one weighted sum"], ["bend", "two units with a bend, then a sum"]] as const} onChange={setHow} />
      {how === "line" && <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}><Slider label="turn the line" show={`${turn}°`} value={turn} min={0} max={180} step={5} onChange={setTurn} /><Slider label="move it" show={shift.toFixed(2)} value={shift} min={-0.8} max={0.8} step={0.05} onChange={setShift} /></div>}
      <Plot h={H} label="Four cases in the plane and where the network draws its border" style={{ marginTop: 10 }}>
        {(W) => {
          const s = Math.min(H - 62, W - 80), l = (W - s) / 2, x = (v: number) => l + ((v + 0.35) / 1.7) * s, y = (v: number) => 24 + s - ((v + 0.35) / 1.7) * s, a = (turn * Math.PI) / 180, c = [0.5 + Math.cos(a) * shift, 0.5 + Math.sin(a) * shift], t = [-Math.sin(a) * 3, Math.cos(a) * 3];
          return (
            <>
              <defs><clipPath id="par"><rect x={l} y={24} width={s} height={s} rx={8} /></clipPath></defs>
              <Axes x={x} y={y} box={{ l, r: l + s, t: 24, b: 24 + s }} xs={[0, 1]} ys={[0, 1]} fx={(v) => (v ? "odd" : "even")} fy={(v) => (v ? "odd" : "even")} xName="first number" yName="second number" />
              <g clipPath="url(#par)">
                {how === "line" ? <line x1={r2(x(c[0] - t[0]))} y1={r2(y(c[1] - t[1]))} x2={r2(x(c[0] + t[0]))} y2={r2(y(c[1] + t[1]))} stroke="var(--ink)" strokeWidth={2.5} />
                  : <><path d={`M${r2(x(-2))} ${r2(y(2.5))} L${r2(x(2.5))} ${r2(y(-2))} L${r2(x(3.5))} ${r2(y(-2))} L${r2(x(-2))} ${r2(y(3.5))} Z`} fill="var(--mark-neural)" opacity={0.16} /><line x1={r2(x(-2))} y1={r2(y(2.5))} x2={r2(x(2.5))} y2={r2(y(-2))} stroke="var(--ink)" strokeWidth={2.5} /><line x1={r2(x(-2))} y1={r2(y(3.5))} x2={r2(x(3.5))} y2={r2(y(-2))} stroke="var(--ink)" strokeWidth={2.5} /></>}
              </g>
              {PTS.map(([p, q], i) => <g key={i}><circle cx={r2(x(p))} cy={r2(y(q))} r={13} fill={SAME[i] ? "var(--lab)" : "var(--mark-neural)"} stroke="var(--surface)" strokeWidth={2.5} /><text x={r2(x(p))} y={r2(y(q) - 20)} textAnchor="middle" fontSize={12.5} fill="var(--ink)">{SAME[i] ? "same" : "different"}</text></g>)}
            </>
          );
        }}
      </Plot>
      <div style={{ ...row, marginTop: 8 }}><Tile label="cases on the right side" value={`${ok} of 4`} color={ok === 4 ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{how === "bend" ? "Two borders with a strip between them. Inside the strip: different. Outside: the same." : ok === 3 ? "Three is the best a straight line can do, wherever you put it." : "Look for a line that has both blue points on one side and both orange ones on the other."}</div>
    </LabBox>
  );
}
