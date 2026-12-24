"use client";

import { useState } from "react";
import { Arrow, Handle, Plane, planeOf, Tag, Tags, type V } from "@/components/plane";

// A letter F and two arrows, before and after a matrix. The verdict is read off the finished matrix (lengths of its
// columns, their dot product, its determinant), never off the chosen button.

type Mat = [number, number, number, number];                       // by rows: a b / c d
const rad = (deg: number) => (deg * Math.PI) / 180;
const turn = (deg: number): Mat => [Math.cos(rad(deg)), -Math.sin(rad(deg)), Math.sin(rad(deg)), Math.cos(rad(deg))];
const flip = (line: number): Mat => { const [c, , s] = turn(2 * line); return [c, s, s, -c]; };
const mul = (A: Mat, B: Mat): Mat => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
const at = (A: Mat, v: V): V => [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]];
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const len = (v: V) => Math.hypot(v[0], v[1]);
const between = (u: V, v: V) => (Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180) / Math.PI;
const show = (v: number, d = 2) => String(Math.round(v * 10 ** d) / 10 ** d || 0).replace("-", "−");

/** What a matrix does, from its entries alone. */
function verdict([a, b, c, d]: Mat): { det: number; ok: boolean; text: string } {
  const one = Math.hypot(a, c), two = Math.hypot(b, d), dot = a * b + c * d, det = a * d - b * c;
  const ok = same(one, 1) && same(two, 1) && same(dot, 0);
  if (!ok) return { det, ok, text: `not orthogonal: ${!same(dot, 0) ? "the columns don’t stand at right angles" : `the columns have the lengths ${show(one)} and ${show(two)}`}` };
  const theta = Math.round((Math.atan2(c, a) * 180) / Math.PI);
  if (det < 0) return { det, ok, text: `orthogonal: a flip in the line at ${(((theta / 2) % 180) + 180) % 180}°` };
  return { det, ok, text: theta === 0 ? "orthogonal: nothing moves, this is I" : `orthogonal: a turn by ${Math.abs(theta)}°${Math.abs(theta) === 180 ? "" : theta > 0 ? " anticlockwise" : " clockwise"}` };
}

/** Where to write the names of the mirror lines: of the two ends of each, the ones with the most room around them. */
function places(lines: number[], tips: V[]): V[] {
  let best: V[] = [], room = -1;
  for (let m = 0; m < 2 ** lines.length; m++) {
    const spots = lines.map((deg, i): V => { const [c, , s] = turn(deg), e = (m >> i) & 1 ? -4.2 : 4.2; return [c * e, s * e]; });
    const all = [...spots, ...tips], gap = Math.min(...spots.flatMap((p, i) => all.slice(i + 1).map((q) => len([p[0] - q[0], p[1] - q[1]]))));
    if (gap > room + 1e-9) { room = gap; best = spots; }
  }
  return best;
}

const MODES = ["turn", "flip", "two flips", "stretch"] as const;
const P = planeOf([-5, 5], [-5, 5], 28);
const F: V[] = [[0.6, 0.4], [1, 0.4], [1, 1.3], [1.6, 1.3], [1.6, 1.7], [1, 1.7], [1, 2.2], [1.9, 2.2], [1.9, 2.6], [0.6, 2.6]];
const outline = (A: Mat) => F.map((q, i) => { const [x, y] = at(A, q); return `${i ? "L" : "M"}${P.X(x)} ${P.Y(y)}`; }).join("") + "Z";
const I2: Mat = [1, 0, 0, 1];
const U = "var(--mark-regression)", W = "var(--mark-neural)", G = "var(--mark-fundamentals)";
const col: React.CSSProperties = { flex: "1 1 250px", minWidth: 0 };
const head: React.CSSProperties = { textAlign: "center", fontSize: 14.5, fontWeight: 650, color: "var(--ink)", marginBottom: -6 };

export function TurnOrFlipLab() {
  const [mode, setMode] = useState<(typeof MODES)[number]>("turn");
  const [a, setA] = useState(40);
  const [b, setB] = useState(70);
  const [k, setK] = useState(1.5);
  const [u, setU] = useState<V>([3, -1]);
  const [v, setV] = useState<V>([-1, 2]);
  const first = mode === "two flips" ? flip(a) : null;
  const A: Mat = mode === "turn" ? turn(a) : mode === "flip" ? flip(a) : first ? mul(flip(b), first) : mul(turn(a), [k, 0, 0, 1]);
  const Au = at(A, u), Av = at(A, v), see = verdict(A);
  // the images have to stay inside the picture, so an arrow may be at most 3.3 long, and never 0
  const guard = (set: (w: V) => void) => (w: V) => { if (len(w) <= 3.3 && len(w) > 0) set(w); };
  const slide = (label: string, value: number, unit: string, set: (x: number) => void, min: number, max: number, step: number) => (
    <label style={{ display: "block", flex: "1 1 200px", fontSize: 14, color: "var(--ink)" }}>{label}: <b>{value}{unit}</b>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
  const spots = places(first ? [a, b] : [a], [Au, Av].map((v): V => [v[0] * (1 + 0.6 / len(v)), v[1] * (1 + 0.6 / len(v))]));
  const mirror = (deg: number, name: string, mark: V) => {
    const [c, , s] = turn(deg), far: V = [6 * c, 6 * s];
    return <g key={name}><line x1={P.X(-far[0])} y1={P.Y(-far[1])} x2={P.X(far[0])} y2={P.Y(far[1])} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="7 5" /><Tag p={P} at={mark} text={name} size={14.5} ink="var(--muted)" gap={0} /></g>;
  };
  const rows: [string, number, number, number][] = [["length of u", len(u), len(Au), 2], ["length of v", len(v), len(Av), 2], ["angle between them", between(u, v), between(Au, Av), 1]];

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {MODES.map((m) => <button key={m} className={`pick${mode === m ? " on" : ""}`} style={mode === m ? undefined : { background: "var(--surface-2)" }} aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", marginBottom: 14 }}>
        {slide(mode === "flip" ? "mirror line at" : mode === "two flips" ? "first mirror line at" : "turn by", a, "°", setA, 0, 180, 5)}
        {mode === "two flips" && slide("second mirror line at", b, "°", setB, 0, 180, 5)}
        {mode === "stretch" && slide("length of the first column", k, "", setK, 0.5, 1.5, 0.25)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <div style={col}>
          <div style={head}>before (drag u and v)</div>
          <Plane p={P} label={`A letter F, u = (${show(u[0])}, ${show(u[1])}) and v = (${show(v[0])}, ${show(v[1])})`} max={360} drag still>
            <path d={outline(I2)} fill={G} fillOpacity={0.3} stroke={G} strokeWidth={2} />
            <Arrow p={P} to={u} ink={U} /><Arrow p={P} to={v} ink={W} />
            <Tags p={P} labels={[{ at: u, text: "u", gap: 20 }, { at: v, text: "v", gap: 20 }]} />
            <Handle p={P} at={u} set={guard(setU)} label="tip of u" ink={U} /><Handle p={P} at={v} set={guard(setV)} label="tip of v" ink={W} />
          </Plane>
        </div>
        <div style={col}>
          <div style={head}>after the matrix A</div>
          <Plane p={P} label={`The same after the matrix A: ${see.text}`} max={360} still>
            {mode === "flip" && mirror(a, "mirror", spots[0])}
            {first && [mirror(a, "first", spots[0]), mirror(b, "second", spots[1])]}
            {first && <path d={outline(first)} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="4 4" />}
            <path d={outline(A)} fill={G} fillOpacity={0.3} stroke={G} strokeWidth={2} />
            <Arrow p={P} to={Au} ink={U} /><Arrow p={P} to={Av} ink={W} />
            <Tags p={P} labels={[{ at: Au, text: "Au", gap: 12 }, { at: Av, text: "Av", gap: 12 }]} />
          </Plane>
        </div>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
        <div><b>A is {see.text}</b></div>
        {rows.map(([name, was, is, d]) => (
          <div key={name}>{name}: {show(was, d)}{d === 1 ? "°" : ""} before, {show(is, d)}{d === 1 ? "°" : ""} after <span style={{ color: "var(--muted)" }}>({same(was, is) ? "kept" : "changed"})</span></div>
        ))}
        <div>determinant: {show(see.det)}, so the F {see.det > 0 ? "reads the right way round" : "is mirrored"}</div>
      </div>
    </div>
  );
}
