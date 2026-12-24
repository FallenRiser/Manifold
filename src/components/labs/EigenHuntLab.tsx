"use client";

import { useState } from "react";
import { Arrow, Handle, Plane, Tag, planeOf, type V } from "@/components/plane";

// Turn a vector of length 1 and see where a 2 by 2 matrix sends it. The stretched directions are worked out from the four
// numbers of the matrix on screen, so the lab knows when v is on one and whether one is still missing.

type Mat = [number, number, number, number]; // a b, then c d
type Line = { deg: number; factor: number; dir: V };

const MATS: Mat[] = [[1, 1, 2, 0], [1, 1, 0, 1], [1, -1, 1, 1], [2, 2, 1, 1], [-1, 2, 2, 2], [2, 0, 0, 2]];
const p = planeOf([-3.5, 3.5], [-3.3, 3.3], 60);
const NEAR = 1.5; // degrees: v snaps onto a stretched direction this close to it
const show = (v: number) => (Math.round(v * 100) / 100 || 0).toString().replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** The directions that the matrix only stretches, or one number if it stretches every direction by the same factor. */
function stretched([a, b, c, d]: Mat): Line[] | number {
  if (!b && !c && a === d) return a;
  const tr = a + d, disc = tr * tr - 4 * (a * d - b * c);
  if (disc < 0) return [];
  const root = Math.sqrt(disc);
  return (disc ? [(tr + root) / 2, (tr - root) / 2] : [tr / 2]).map((factor) => {
    let x = b, y = factor - a; // solves the first row of (A − factor·I)v = 0
    if (!x && !y) { x = factor - d; y = c; } // that row was empty, so take the second
    const g = (Number.isInteger(factor) ? gcd(x, y) : 1) * (x < 0 || (x === 0 && y < 0) ? -1 : 1);
    return { factor, dir: [x / g, y / g] as V, deg: ((Math.atan2(y, x) * 180) / Math.PI + 180) % 180 };
  });
}

/** Which stretched direction is v on? The angle is moved exactly onto it when it is close. */
function snap(t: number, lines: Line[]): { t: number; hit: number } {
  for (let i = 0; i < lines.length; i++) {
    const off = ((((t - lines[i].deg) % 180) + 270) % 180) - 90; // from −90 to 90
    if (Math.abs(off) <= NEAR) return { t: t - off, hit: i };
  }
  return { t, hit: -1 };
}

export function EigenHuntLab() {
  const [k, setK] = useState(0);
  const [deg, setDeg] = useState(20);
  const [found, setFound] = useState<number[]>([]);
  const [claim, setClaim] = useState(false);

  const [a, b, c, d] = MATS[k], all = stretched(MATS[k]), every = typeof all === "number", lines = every ? [] : all;
  const { t, hit } = snap(deg, lines);
  const v: V = [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
  const w: V = [a * v[0] + b * v[1], c * v[0] + d * v[1]], size = Math.hypot(...w);
  const factor = every ? all : hit >= 0 ? lines[hit].factor : null;
  const cross = v[0] * w[1] - v[1] * w[0], side = cross > 0 ? 1 : -1;
  const between = Math.round((Math.atan2(Math.abs(cross), v[0] * w[0] + v[1] * w[1]) * 180) / Math.PI);
  const missing = lines.length - found.length;

  function turn(next: number) {
    const at = snap(next, lines).hit;
    setDeg(next); setClaim(false);
    if (at >= 0 && !found.includes(at)) setFound([...found, at]);
  }
  const start = (i: number) => { setK(i); setDeg(20); setFound([]); setClaim(false); };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {MATS.map((_, i) => <button key={i} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => start(i)}>Matrix {i + 1}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, color: "var(--ink)" }}>A =
          <span role="img" aria-label={`first row ${show(a)}, ${show(b)}, second row ${show(c)}, ${show(d)}`} style={{ display: "grid", gridTemplateColumns: "repeat(2, 30px)", textAlign: "center", lineHeight: 1.6, fontWeight: 650, fontVariantNumeric: "tabular-nums", borderLeft: "2px solid var(--ink)", borderRight: "2px solid var(--ink)", borderRadius: 7 }}>
            {[a, b, c, d].map((x, i) => <span key={i}>{show(x)}</span>)}
          </span>
        </div>
        <label style={{ flex: "1 1 190px", fontSize: 14, color: "var(--ink)" }}>angle of v: <b>{show(Math.round(t))}°</b>
          <input type="range" min={0} max={359} step={1} value={deg} onChange={(e) => turn(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
        </label>
      </div>
      <Plane p={p} drag still max={420} label={`v at ${Math.round(t)} degrees and Av, for matrix ${k + 1}`}>
        <circle cx={p.X(0)} cy={p.Y(0)} r={60} fill="none" stroke="var(--border-strong)" strokeDasharray="4 4" />
        {found.map((i) => <Arrow key={i} p={p} from={[-6 * Math.cos((lines[i].deg * Math.PI) / 180), -6 * Math.sin((lines[i].deg * Math.PI) / 180)]} to={[6 * Math.cos((lines[i].deg * Math.PI) / 180), 6 * Math.sin((lines[i].deg * Math.PI) / 180)]} ink="var(--mark-neural)" w={1.8} dash head={false} />)}
        <Arrow p={p} from={[-6 * v[0], -6 * v[1]]} to={[6 * v[0], 6 * v[1]]} ink="var(--border-strong)" w={1.2} head={false} />
        <Arrow p={p} to={w} ink="var(--mark-regression)" w={7} />
        <Arrow p={p} to={v} ink="var(--mark-fundamentals)" w={3.4} />
        {size < 1e-9 ? <Tag p={p} at={[0, 0]} from={[v[0], v[1]]} text="Av = 0" ink="var(--c-regression)" gap={18} /> : <Tag p={p} at={w} from={factor === 1 ? [w[0] + v[1], w[1] - v[0]] : [0, 0]} text="Av" ink="var(--c-regression)" gap={20} />}
        <Tag p={p} at={v} from={[v[0] - side * v[1], v[1] + side * v[0]]} text="v" ink="var(--c-fundamentals)" gap={20} />
        <Handle p={p} at={[Math.round(v[0] * 1000) / 1000, Math.round(v[1] * 1000) / 1000]} set={([x, y]) => turn((Math.round((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360)} label="tip of v" ink="var(--mark-fundamentals)" step={0.04} />
      </Plane>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}><button className="btn btn-fam" onClick={() => setClaim(true)}>That&rsquo;s all of them</button></div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>{factor === null ? between % 180 ? `Av points ${between}° away from v.` : "Av is almost on the line of v." : <><b>On the same line: Av = {show(factor)} · v.</b>{factor < 0 ? " It points the other way." : factor === 0 ? " This direction is squashed to a point." : ""}</>}</div>
        <div style={{ color: "var(--muted)" }}>{every ? "It has been on the line at every angle so far." : found.length ? <>Found: {found.map((i) => `factor ${show(lines[i].factor)} along (${lines[i].dir.map(show).join(", ")})`).join(" and ")}.</> : "Found: nothing yet."}</div>
        {claim && <div style={{ color: missing ? "var(--bad)" : "var(--good)", fontWeight: 600 }}>{every ? `Right. Every direction is stretched by ${show(all)}.` : missing ? `Not yet. ${missing === 1 ? "One direction is" : `${missing} directions are`} still missing.` : found.length ? `Right. ${found.length === 1 ? "That's the only one" : "There are no others"}.` : "Right. This matrix turns every arrow."}</div>}
      </div>
    </div>
  );
}
