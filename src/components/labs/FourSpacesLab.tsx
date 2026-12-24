"use client";

import { useState } from "react";
import { Arrow, Handle, Plane, Tags, planeOf, type PlaneBox, type V } from "@/components/plane";

// Left the input x, split into its row space part and its null space part. Right the output Ax. Everything, also the
// rank and the lines, is worked out from the matrix on screen.

type M2 = [V, V];
export const MATRICES: { name: string; A: M2 }[] = [
  { name: "rank 1", A: [[1, 2], [1, 2]] },
  { name: "another of rank 1", A: [[1, 0], [2, 0]] },
  { name: "rank 2", A: [[2, 1], [-1, 1]] },
  { name: "rank 0", A: [[0, 0], [0, 0]] },
];
const inp = planeOf([-4, 4], [-4, 4], 36), out = planeOf([-12, 12], [-12, 12], 12);
const ROW = "var(--mark-fundamentals)", NULL = "var(--mark-regression)";
const START: V = [3, 1];

const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const tidy = (v: number) => Math.round(v * 1000) / 1000 || 0;
const add = (a: V, b: V, t = 1): V => [tidy(a[0] + t * b[0]), tidy(a[1] + t * b[1])];
export const times = (A: M2, x: V): V => [tidy(dot(A[0], x)), tidy(dot(A[1], x))];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** the shortest whole-number vector on the line of the first of these that isn't 0 */
const along = (...vs: V[]): V | null => { const v = vs.find((a) => a[0] || a[1]); return v ? [v[0] / gcd(...v), v[1] / gcd(...v)] : null; };

export function read(A: M2) {
  const row = along(A[0], A[1]), column = along([A[0][0], A[1][0]], [A[0][1], A[1][1]]);
  const rank = !row ? 0 : A[0][0] * A[1][1] - A[0][1] * A[1][0] === 0 ? 1 : 2;
  return { rank, row, column, across: rank === 1 && row ? turned(row) : null, left: rank === 1 && column ? turned(column) : null };
}
/** perpendicular to v, with the first entry that isn't 0 positive */
const turned = (v: V): V => (v[1] > 0 ? [v[1], -v[0] || 0] : [-v[1] || 0, v[0]]);
/** x as (row space part, null space part) */
export function split(A: M2, x: V): [V, V] {
  const { rank, row } = read(A);
  const part: V = rank === 2 ? x : rank === 0 || !row ? [0, 0] : add([0, 0], row, dot(x, row) / dot(row, row));
  return [part, add(x, part, -1)];
}
const inside = (x: V) => Math.abs(x[0]) <= 3.5 && Math.abs(x[1]) <= 3.5;
/** one step along a direction, and from the edge back to the other end */
export function step(x: V, dir: V): V {
  const d = Math.max(Math.abs(dir[0]), Math.abs(dir[1])) > 1 ? ([dir[0] / 2, dir[1] / 2] as V) : dir;
  if (inside(add(x, d))) return add(x, d);
  let y = x;
  while (inside(add(y, d, -1))) y = add(y, d, -1);
  return y;
}
const n = (v: number) => tidy(v).toString().replace("-", "−");
const show = (v: V) => `(${n(v[0])}, ${n(v[1])})`;

function Line({ p, dir, through = [0, 0], ink, w = 9, dash }: { p: PlaneBox; dir: V; through?: V; ink: string; w?: number; dash?: boolean }) {
  const far = (p.x[1] * 3) / Math.max(Math.abs(dir[0]), Math.abs(dir[1])), a = add(through, dir, -far), b = add(through, dir, far);
  return <line x1={p.X(a[0])} y1={p.Y(a[1])} x2={p.X(b[0])} y2={p.Y(b[1])} stroke={ink} strokeWidth={w} strokeDasharray={dash ? "5 5" : undefined} opacity={dash ? 1 : 0.38} />;
}
const Key = ({ ink, children }: { ink: string; children: React.ReactNode }) => (
  <div><i style={{ display: "inline-block", width: 17, height: 6, borderRadius: 3, marginRight: 7, verticalAlign: "middle", background: ink }} />{children}</div>
);

export function FourSpacesLab() {
  const [k, setK] = useState(0);
  const [x, setX] = useState<V>(START);
  const [note, setNote] = useState("");
  const A = MATRICES[k].A, { rank, row, column, across, left } = read(A), [used, lost] = split(A, x), Ax = times(A, x);
  const place = (dir: V | null, zero: boolean) => (dir ? `the line through ${show(dir)}` : zero ? "only 0" : "the whole plane");
  function go(to: V) {
    if (to[0] === x[0] && to[1] === x[1]) return setNote("No room for a step from here. Drag x closer to 0.");
    const next = times(A, to), same = next[0] === Ax[0] && next[1] === Ax[1];
    setNote(same ? `x moved, and Ax stayed at ${show(Ax)}.` : "x moved, and Ax moved too.");
    setX(to);
  }
  const far = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const named = (part: V, other: V) => far(part, [0, 0]) > 0.8 && far(part, x) > 0.9 && far(part, other) > 0.8;
  const words: React.CSSProperties = { fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)" };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {MATRICES.map((m, i) => <button key={m.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => { setK(i); setX(START); setNote(""); }}>{m.name}</button>)}
        <span style={{ display: "inline-grid", gridTemplateColumns: "auto auto", gap: "0 13px", textAlign: "right", fontSize: 15.5, fontWeight: 700, lineHeight: 1.35, padding: "0 9px", borderLeft: "2px solid var(--ink)", borderRight: "2px solid var(--ink)", borderRadius: 9, color: "var(--ink)" }} role="img" aria-label={`A has the rows ${show(A[0])} and ${show(A[1])}`}>
          {A.flat().map((v, i) => <span key={i}>{n(v)}</span>)}
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 20px" }}>
        <div style={{ flex: "1 1 250px", minWidth: 0 }}>
          <div style={{ ...words, fontWeight: 650, textAlign: "center" }}>the input x</div>
          <Plane p={inp} drag max={320} ticks={2} label={`the input x = ${show(x)}, split into ${show(used)} in the row space and ${show(lost)} in the null space`}>
            {rank !== 1 && <rect width={inp.W} height={inp.H} fill={rank ? ROW : NULL} opacity={0.16} />}
            {rank === 1 && row && across && <><Line p={inp} dir={row} ink={ROW} /><Line p={inp} dir={across} ink={NULL} /><Line p={inp} dir={across} through={x} ink="var(--muted)" w={1.8} dash /></>}
            <Arrow p={inp} to={used} ink={ROW} w={6} />
            <Arrow p={inp} to={lost} ink={NULL} w={6} />
            <Arrow p={inp} to={x} w={2.6} />
            <Tags p={inp} ticks={2} labels={[{ at: x, text: "x", size: 18, gap: 18 }, named(used, lost) && { at: used, text: "row part", size: 15 }, named(lost, used) && { at: lost, text: "null part", size: 15 }]} />
            <Handle p={inp} at={x} set={go} label="the input x" ink="var(--ink)" />
          </Plane>
          <div style={words}><Key ink={ROW}>row space: {place(rank === 1 ? row : null, rank === 0)}</Key><Key ink={NULL}>null space: {place(across, rank === 2)}</Key></div>
        </div>
        <div style={{ flex: "1 1 250px", minWidth: 0 }}>
          <div style={{ ...words, fontWeight: 650, textAlign: "center" }}>the output Ax</div>
          <Plane p={out} max={320} ticks={4} label={`the output Ax = ${show(Ax)}`}>
            {rank === 2 && <rect width={out.W} height={out.H} fill={ROW} opacity={0.16} />}
            {rank === 1 && column && left && <><Line p={out} dir={column} ink={ROW} /><Line p={out} dir={left} ink="var(--muted)" w={1.8} dash /></>}
            <Arrow p={out} to={Ax} w={4} />
            <Tags p={out} ticks={4} labels={[{ at: Ax, text: "Ax", size: 18, gap: 18 }]} />
          </Plane>
          <div style={words}><Key ink={ROW}>column space: {place(rank === 1 ? column : null, rank === 0)}</Key><Key ink="var(--muted)">left null space: {place(left, rank === 2)}</Key></div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center", marginTop: 12 }}>
        <button className="btn btn-fam" disabled={rank === 2} onClick={() => go(step(x, across ?? [1, 0]))}>Step along the null space</button>
        <button className="btn" disabled={rank === 0} onClick={() => go(step(x, row ?? [1, 0]))}>Step along the row space</button>
      </div>
      <div role="status" style={{ ...words, background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13, fontVariantNumeric: "tabular-nums" }}>
        <div><b>x = {show(x)}</b> = <span style={{ color: "var(--c-fundamentals)", fontWeight: 650 }}>{show(used)}</span> + <span style={{ color: "var(--c-regression)", fontWeight: 650 }}>{show(lost)}</span>, the row part plus the null part</div>
        <div><b>Ax = {show(Ax)}</b>. The row part alone gives {show(times(A, used))}, the null part {show(times(A, lost))}.</div>
        <div>rank {rank} + nullity {2 - rank} = 2, the number of columns</div>
        {note && <div style={{ color: "var(--muted)" }}>{note}</div>}
      </div>
    </div>
  );
}
