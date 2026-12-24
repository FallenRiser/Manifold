"use client";

import { useState } from "react";
import { Arrow, Handle, Plane, Tags, planeOf, type V } from "@/components/plane";

// Apply a 2 by 2 matrix again and again to one point. The two directions and their factors are worked out from the matrix, the point
// is split along them, and each part is multiplied by its own factor. The path comes from real multiplications, not from the split.

type Mat = [number, number, number, number]; // a b, then c d
type Line = { factor: number; dir: V };

const MATS: { mat: Mat; from: V }[] = [
  { mat: [0.9, 0.3, 0.1, 0.7], from: [4, 0] },
  { mat: [0.1, 0.9, 0.9, 0.1], from: [4.5, 0.5] },
  { mat: [1, 0.4, 0.2, 0.8], from: [2.5, -1] },
  { mat: [1, 0.5, 0, 1], from: [-3, 2] },
];
const LAST = 8, INK = ["regression", "neural"], UP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const p = planeOf([-6, 6], [-4.3, 4.3], 35);
const tidy = (v: number, d = 1000) => Math.round(v * d) / d || 0;
const show = (v: number, d = 100) => tidy(v, d).toString().replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const times = ([a, b, c, d]: Mat, [x, y]: V): V => [a * x + b * y, c * x + d * y];

/** The eigenvalues of the matrix with one direction each, in the smallest whole numbers. The entries have one decimal, so count in tenths. */
function directions(mat: Mat): Line[] {
  const [a, b, c, d] = mat.map((v) => Math.round(v * 10)), tr = a + d, disc = tr * tr - 4 * (a * d - b * c);
  if (disc < 0) return [];
  const root = Math.sqrt(disc);
  return (disc ? [(tr + root) / 2, (tr - root) / 2] : [tr / 2]).map((f) => {
    let x = b, y = f - a;
    if (!x && !y) { x = f - d; y = c; }
    const g = (Number.isInteger(f) ? gcd(x, y) : 1) * (x < 0 || (x === 0 && y < 0) ? -1 : 1);
    return { factor: f / 10, dir: [x / g, y / g] as V };
  });
}
/** how much of each direction x contains, or null if there aren't two */
function split(x: V, lines: Line[]): V | null {
  if (lines.length < 2) return null;
  const [u, v] = [lines[0].dir, lines[1].dir], det = u[0] * v[1] - u[1] * v[0];
  return [(x[0] * v[1] - x[1] * v[0]) / det, (u[0] * x[1] - u[1] * x[0]) / det];
}

export function MatrixPowersLab() {
  const [m, setM] = useState(0);
  const [x, setX] = useState<V>(MATS[0].from);
  const [k, setK] = useState(0);
  const { mat } = MATS[m], lines = directions(mat), parts = split(x, lines);
  const path: V[] = [x];
  for (let i = 0; i < LAST; i++) path.push(times(mat, path[i]));
  const now = path[k], out = Math.abs(now[0]) > 6 || Math.abs(now[1]) > 4.3;
  const grown = parts?.map((c, i) => c * lines[i].factor ** k), first: V = grown ? [grown[0] * lines[0].dir[0], grown[0] * lines[0].dir[1]] : [0, 0];
  const step = times(mat, now).map((v, i) => v - now[i]);
  const across: V = [x[1] - now[1], now[0] - x[0]], away = across[0] * now[0] + across[1] * now[1] < 0 ? -1 : 1; // the label stands beside the path
  const pick = (i: number) => { setM(i); setX(MATS[i].from); setK(0); };
  const name = k === 0 ? "x" : k === 1 ? "Ax" : `A${UP[k]}x`, far = (v: V): V => [v[0] * 9, v[1] * 9];

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {MATS.map((_, i) => <button key={i} className={`pick${m === i ? " on" : ""}`} style={m === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={m === i} onClick={() => pick(i)}>Matrix {i + 1}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, color: "var(--ink)" }}>A =
          <span role="img" aria-label={`first row ${show(mat[0])}, ${show(mat[1])}, second row ${show(mat[2])}, ${show(mat[3])}`} style={{ display: "grid", gridTemplateColumns: "repeat(2, 38px)", textAlign: "center", lineHeight: 1.6, fontWeight: 650, fontVariantNumeric: "tabular-nums", borderLeft: "2px solid var(--ink)", borderRight: "2px solid var(--ink)", borderRadius: 7 }}>
            {mat.map((v, i) => <span key={i}>{show(v)}</span>)}
          </span>
        </div>
        <label style={{ flex: "1 1 150px", fontSize: 14, color: "var(--ink)" }}>times applied: <b>{k}</b>
          <input type="range" min={0} max={LAST} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
        </label>
        <button className="btn btn-fam" disabled={k === LAST} onClick={() => setK(Math.min(LAST, k + 1))}>Once more</button>
      </div>
      <Plane p={p} drag max={480} label={`the path of the point after ${k} of ${LAST} steps, with its parts along ${lines.length} direction${lines.length === 1 ? "" : "s"}`}>
        {lines.map((l, i) => <Arrow key={i} p={p} from={far([-l.dir[0], -l.dir[1]])} to={far(l.dir)} ink={`var(--mark-${INK[i]})`} w={1.4} dash head={false} />)}
        {grown && <Arrow p={p} to={first} ink="var(--mark-regression)" w={5} />}
        {grown && <Arrow p={p} from={first} to={now} ink="var(--mark-neural)" w={5} />}
        <path d={path.slice(0, k + 1).map((q, i) => `${i ? "L" : "M"}${p.X(tidy(q[0]))} ${p.Y(tidy(q[1]))}`).join("")} fill="none" stroke="var(--ink)" strokeWidth={1.6} />
        {path.slice(1, k + 1).map((q, i) => <circle key={i} cx={p.X(tidy(q[0]))} cy={p.Y(tidy(q[1]))} r={i === k - 1 ? 6.5 : 4} fill="var(--ink)" />)}
        <Tags p={p} labels={[{ at: x, text: "x", ink: "var(--c-fundamentals)", gap: 20 }, k > 0 && !out && { at: now, from: [now[0] - away * across[0], now[1] - away * across[1]], text: name }]} />
        <Handle p={p} at={x} set={setX} label="starting point x" ink="var(--mark-fundamentals)" />
      </Plane>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div><b>{name} = ({show(now[0])}, {show(now[1])})</b>{out ? ". It has left the picture." : ""}</div>
        {parts && grown ? lines.map((l, i) => (
          <div key={i}><i style={{ display: "inline-block", width: 17, height: 4, borderRadius: 2, marginRight: 7, verticalAlign: "middle", background: `var(--mark-${INK[i]})` }} />
            along ({l.dir.map((v) => show(v)).join(", ")}): {show(parts[i])}{k > 0 && <> · {l.factor < 0 ? `(${show(l.factor)})` : show(l.factor)}{k > 1 && UP[k]} = {show(grown[i])}</>}
          </div>
        )) : <div>Only one direction, ({lines[0].dir.map((v) => show(v)).join(", ")}) with the factor {show(lines[0].factor)}. So most points can&rsquo;t be split. The next step adds ({show(step[0])}, {show(step[1])}).</div>}
      </div>
    </div>
  );
}
