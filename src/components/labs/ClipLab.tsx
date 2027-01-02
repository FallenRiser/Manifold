"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { Plane, Arrow, Tags, Handle, planeOf, type V } from "@/components/plane";

// One gradient with two numbers, cut in two ways: each number on its own to the limit, or the whole arrow to the limit.

const P = planeOf([-5.4, 5.4], [-3.6, 3.6], 48);
export const cut = (g: V, lim: number, how: "value" | "length"): V => { if (how === "value") return g.map((v) => Math.max(-lim, Math.min(lim, v))) as V; const l = Math.hypot(...g); return l > lim ? [(g[0] * lim) / l, (g[1] * lim) / l] : g; };
export const turn = (a: V, b: V) => { const c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1); return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI; };

export function ClipLab() {
  const [g, setG] = useState<V>([5, 1]);
  const [lim, setLim] = useState(1);
  const [how, setHow] = useState<"value" | "length">("value");
  const c = cut(g, lim, how), a = turn(g, c), same = Math.hypot(g[0] - c[0], g[1] - c[1]) < 1e-9;
  const S = (v: number) => v * P.u;
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="how to clip" value={how} options={[["value", "each number to the limit"], ["length", "the whole arrow to the limit"]] as const} onChange={setHow} />
      <Plane p={P} drag max={540} label={`a gradient of ${g.join(" and ")}, clipped to ${c.map((v) => v.toFixed(2)).join(" and ")}`}>
        {how === "value" ? <rect x={P.X(-lim)} y={P.Y(lim)} width={S(2 * lim)} height={S(2 * lim)} fill="var(--mark-data)" opacity={0.16} /> : <circle cx={P.X(0)} cy={P.Y(0)} r={S(lim)} fill="var(--mark-data)" opacity={0.16} />}
        <Arrow p={P} to={g} ink="var(--muted)" />
        <Arrow p={P} to={c} ink="var(--mark-neural)" w={4.4} />
        <Handle p={P} at={g} set={setG} label="the gradient" ink="var(--muted)" />
        <Tags p={P} labels={[{ at: g, from: [0, 0], text: "gradient" }, !same && { at: c, from: [0, 0], text: "clipped", ink: "var(--c-neural)" }]} />
      </Plane>
      <Slider label="limit" show={lim} value={lim} min={0.5} max={5} step={0.5} onChange={setLim} />
      <div style={{ ...row, marginTop: 8 }}>
        <Tile label="clipped gradient" value={`(${c.map((v) => v.toFixed(2).replace("-", "−")).join(", ")})`} />
        <Tile label="turned by" value={`${a.toFixed(0)}°`} color={a > 0.5 ? "var(--bad)" : "var(--good)"} />
      </div>
      <div role="status" style={say}>{same ? "Inside the limit, nothing is changed." : a > 0.5 ? "The large number was cut and the small one wasn’t. So the arrow now points somewhere else." : "Shorter, and still pointing the same way."}</div>
    </LabBox>
  );
}
