"use client";

import { useState } from "react";
import { Arrow, Plane, planeOf, Tags, type V } from "@/components/plane";

// Two unit vectors at right angles, turned together round the circle, and where a 2 by 2 matrix sends them. At one angle the
// images are at right angles too. That angle, the lengths and the ellipse are all worked out from the matrix.

type Mat = [number, number, number, number]; // by rows
const MATS: { name: string; mat: Mat }[] = [
  { name: "Matrix 1", mat: [2, 1, 0, 1] },
  { name: "Matrix 2", mat: [2, 1, 1, -1] },
  { name: "Matrix 3", mat: [2, 1, 1, 0.5] },
  { name: "Matrix 4", mat: [0, -1.5, 1.5, 0] },
];
const V1 = "var(--mark-regression)", V2 = "var(--mark-neural)";
const pIn = planeOf([-1.55, 1.55], [-1.55, 1.55], 72), pOut = planeOf([-2.9, 2.9], [-2.1, 2.1], 50);
const show = (v: number, d = 2) => String(Math.round(v * 10 ** d) / 10 ** d || 0).replace("-", "−");
const at = ([a, b, c, d]: Mat, [x, y]: V): V => [a * x + b * y, c * x + d * y];

/** the angle, from 0 up to 90 degrees, at which the two images are perpendicular */
export function rightAngle([a, b, c, d]: Mat) {
  const aa = a * a + c * c, ab = a * b + c * d, bb = b * b + d * d;
  const t = ((Math.atan2(2 * ab, aa - bb) / 2) * 180) / Math.PI;
  return ((t % 90) + 90) % 90;
}
export function read(mat: Mat, deg: number) {
  const t = (deg * Math.PI) / 180, v: V = [Math.cos(t), Math.sin(t)], w: V = [-Math.sin(t), Math.cos(t)];
  const Av = at(mat, v), Aw = at(mat, w), dot = Av[0] * Aw[0] + Av[1] * Aw[1], lv = Math.hypot(...Av), lw = Math.hypot(...Aw);
  const flat = lv < 1e-9 || lw < 1e-9;
  return { v, w, Av, Aw, lv, lw, flat, right: Math.abs(dot) < 1e-9 * Math.max(1, lv * lw), between: flat ? 90 : (Math.acos(Math.max(-1, Math.min(1, dot / (lv * lw)))) * 180) / Math.PI };
}

export function CircleToEllipseLab() {
  const [m, setM] = useState(0);
  const [deg, setDeg] = useState(0);
  const { mat } = MATS[m], s = read(mat, deg), det = mat[0] * mat[3] - mat[1] * mat[2];
  const round = Array.from({ length: 73 }, (_, i) => at(mat, [Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)]));
  const path = round.map(([x, y], i) => `${i ? "L" : "M"}${pOut.X(x)} ${pOut.Y(y)}`).join("");
  const every = Math.abs(mat[0] ** 2 + mat[2] ** 2 - mat[1] ** 2 - mat[3] ** 2) < 1e-9 && Math.abs(mat[0] * mat[1] + mat[2] * mat[3]) < 1e-9;
  const [big, small] = s.lv >= s.lw ? [s.lv, s.lw] : [s.lw, s.lv];
  const col: React.CSSProperties = { flex: "1 1 230px", minWidth: 0 }, head: React.CSSProperties = { textAlign: "center", fontSize: 14.5, fontWeight: 650, color: "var(--ink)", marginBottom: -6 };
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {MATS.map((x, i) => <button key={x.name} className={`pick${m === i ? " on" : ""}`} style={m === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={m === i} onClick={() => { setM(i); setDeg(0); }}>{x.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, color: "var(--ink)" }}>A =
          <span role="img" aria-label={`first row ${show(mat[0])}, ${show(mat[1])}, second row ${show(mat[2])}, ${show(mat[3])}`} style={{ display: "grid", gridTemplateColumns: "repeat(2, 38px)", textAlign: "center", lineHeight: 1.6, fontWeight: 650, fontVariantNumeric: "tabular-nums", borderLeft: "2px solid var(--ink)", borderRight: "2px solid var(--ink)", borderRadius: 7 }}>
            {mat.map((v, i) => <span key={i}>{show(v)}</span>)}
          </span>
        </div>
        <label style={{ flex: "1 1 170px", fontSize: 14, color: "var(--ink)" }}>both turned by <b>{show(deg, 1)}°</b>
          <input type="range" min={0} max={90} step={1} value={deg} onChange={(e) => setDeg(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
        </label>
        <button className="btn btn-fam" onClick={() => setDeg(rightAngle(mat))}>Find the right angle</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 18px", marginTop: 14 }}>
        <div style={col}>
          <div style={head}>going in</div>
          <Plane p={pIn} still max={250} label={`two unit vectors at right angles, turned by ${show(deg, 1)} degrees`}>
            <circle cx={pIn.X(0)} cy={pIn.Y(0)} r={72} fill="none" stroke="var(--muted)" strokeWidth={1.4} />
            <Arrow p={pIn} to={s.v} ink={V1} /><Arrow p={pIn} to={s.w} ink={V2} />
            <Tags p={pIn} labels={[{ at: s.v, text: "v", ink: "var(--c-regression)" }, { at: s.w, text: "w", ink: "var(--c-neural)" }]} />
          </Plane>
        </div>
        <div style={col}>
          <div style={head}>coming out</div>
          <Plane p={pOut} still max={330} label={`their images, ${show(s.lv)} and ${show(s.lw)} long, at an angle of ${show(s.between, 0)} degrees`}>
            <path d={path} fill="color-mix(in srgb, var(--mark-fundamentals) 13%, transparent)" stroke="var(--muted)" strokeWidth={1.4} />
            <Arrow p={pOut} to={s.Av} ink={V1} /><Arrow p={pOut} to={s.Aw} ink={V2} />
            <Tags p={pOut} labels={[{ at: s.Av, text: "Av", ink: "var(--c-regression)" }, { at: s.Aw, text: "Aw", ink: "var(--c-neural)" }]} />
          </Plane>
        </div>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>Av is <b>{show(s.lv)}</b> long, Aw is <b>{show(s.lw)}</b>. {s.flat ? "One of them has shrunk to nothing." : <>The angle between them: <b>{show(s.between, s.right ? 0 : 1)}°</b>.</>}</div>
        <div>{s.right
          ? <><b>{every ? "A right angle, wherever you turn." : s.flat ? "This is the place." : "A right angle."}</b> The singular values are {show(big)} and {show(small)}. Their product is {show(big * small)}, and |det A| = {show(Math.abs(det))}.</>
          : <>Not a right angle yet. Keep turning.</>}</div>
      </div>
    </div>
  );
}
