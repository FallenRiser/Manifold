"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Plane, Arrow, Tags, Handle, planeOf, type V } from "@/components/plane";

// Three texts, reduced to how often they say "coffee" and "soup". You copy the first one out several times in a row; its
// arrow gets longer and keeps its direction. Distance and angle to the other two are worked out from the counts.

const P = planeOf([-0.7, 9.4], [-0.7, 6.4], 48);
export const LONG: V = [6, 2], SOUP: V = [1, 3];
export const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const cos = (a: V, b: V) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1);

export function AngleLab() {
  const [a, setA] = useState<V>([2, 1]);
  const [k, setK] = useState(1);
  const m: V = [a[0] * k, a[1] * k], fit = m[0] <= 9 && m[1] <= 6, zero = !a[0] && !a[1];
  const nearD = dist(m, LONG) < dist(m, SOUP) ? 0 : 1, nearC = cos(a, LONG) > cos(a, SOUP) ? 0 : 1, name = ["the long coffee review", "the short soup review"];
  const blue = "var(--mark-regression)", orange = "var(--mark-neural)", green = "var(--mark-trees)";
  return (
    <LabBox>
      <Plane p={P} label="Three texts as arrows: across, how often they say coffee; up, how often they say soup" max={520} ticks={1} drag>
        <Arrow p={P} to={LONG} ink={blue} />
        <Arrow p={P} to={SOUP} ink={green} />
        {fit && <Arrow p={P} to={m} ink={orange} w={4} />}
        {fit && <Handle p={P} at={m} set={(v) => setA([Math.max(0, Math.round(v[0] / k)), Math.max(0, Math.round(v[1] / k))])} label="your text" ink={orange} step={k} />}
        <Tags p={P} labels={[{ at: LONG, text: "long coffee review", from: [0, 0], ink: "var(--c-regression)" }, { at: SOUP, text: "soup review", from: [0, 0], ink: "var(--c-trees)" }, fit && !zero && { at: m, text: "yours", from: [0, 0], ink: "var(--c-neural)" }]} />
      </Plane>
      <Slider label="your text, written out in a row" show={`${k} ${k === 1 ? "time" : "times"}`} value={k} min={1} max={4} step={1} onChange={setK} />
      <div style={{ ...row, marginTop: 8 }}>
        <Tile label="distance to coffee, soup" value={`${dist(m, LONG).toFixed(2)}, ${dist(m, SOUP).toFixed(2)}`} note={`nearer: ${name[nearD]}`} />
        <Tile label="cosine to coffee, soup" value={zero ? "–" : `${cos(a, LONG).toFixed(2)}, ${cos(a, SOUP).toFixed(2)}`} note={zero ? "an empty text has no direction" : `more alike: ${name[nearC]}`} />
      </div>
      <div role="status" style={say}>{!fit ? "The arrow has left the picture, but it still points the same way." : zero ? "Your text says neither word." : nearD !== nearC ? <><b>The two don&rsquo;t agree.</b> Distance looks at where the tips are. The cosine looks only at the direction.</> : "This time, distance and angle pick the same review."}</div>
    </LabBox>
  );
}
