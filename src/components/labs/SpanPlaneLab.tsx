"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mulberry32 } from "@/lib/fit";
import { Choose, LabBox, Slider, doIt, row, say, signed } from "@/components/labKit";

// What two vectors reach in space: the sheet through 0, cut out of a glass box that you can turn. Mixes are really worked
// out as a·u + b·v, and the sheet is where the plane of u and v meets the box. Seen along the sheet, all of it is one line.
// The sliders move the arrows themselves: the bold ones are a·u and b·v, the pale ones u and v. Nothing stays behind.
// With `normal`, three planes given by an equation, and the arrow made of its coefficients: at 90° to every mix, and not to the axes.

type V3 = [number, number, number];
const dot = (p: V3, q: V3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const at = (p: V3, d: V3, t: number): V3 => [p[0] + t * d[0], p[1] + t * d[1], p[2] + t * d[2]];
const r1 = (v: number) => Math.round(v * 10) / 10 || 0;

const U: V3 = [1, 0, 1];
const VS = { own: [0, 1, 1], inside: [1, -1, 0], line: [-1, 0, -1] } as Record<"own" | "inside" | "line", V3>;
const NAMES = [["own", "v = (0, 1, 1)"], ["inside", "v = (1, −1, 0)"], ["line", "v = (−1, 0, −1)"]] as const;
const SHOW = [["one", "one mix"], ["many", "200 mixes"], ["all", "every mix"]] as const;
const B = 3, W = 440, H = 440, UNIT = 41, EYE = 24, TILT = 20, MOST = 1.5, STEP = 0.25, OPEN = 250;
const PLANES = { sheet: [U, VS.own, [1, 1, -1]], leaning: [[1, -1, 1], [-1, 0, 2], [2, 3, 1]], floor: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] } as Record<"sheet" | "leaning" | "floor", [V3, V3, V3]>;
const EQUATIONS = [["sheet", "x + y − z = 0"], ["leaning", "2x + 3y + z = 0"], ["floor", "z = 0"]] as const;
const NI = "var(--mark-clustering)";
const UI = "var(--mark-regression)", VI = "var(--mark-neural)", SI = "var(--mark-fundamentals)";
const mix = (v: V3, a: number, b: number, u: V3 = U): V3 => [a * u[0] + b * v[0], a * u[1] + b * v[1], a * u[2] + b * v[2]];
const angle = (p: V3, q: V3) => Math.round((Math.acos(dot(p, q) / Math.sqrt(dot(p, p) * dot(q, q))) * 180) / Math.PI);
/** the turns from which you look exactly along a plane, and the tilt you need for it */
function along(n: V3): { turns: number[]; tilt: number } {
  const size = Math.hypot(n[0], n[1]);
  if (size < 1e-9) return { turns: [], tilt: 0 };
  const way = (Math.atan2(n[1], n[0]) * 180) / Math.PI, off = (Math.acos((-n[2] * Math.tan((TILT * Math.PI) / 180)) / size) * 180) / Math.PI;
  return { turns: [way + off, way - off].map((t) => (Math.round(t * 10) / 10 + 360) % 360), tilt: TILT };
}

const rand = mulberry32(4);
const AMOUNTS = Array.from({ length: 200 }, () => [MOST * (2 * rand() - 1), MOST * (2 * rand() - 1)] as const);

/** the eye, and the directions "right" and "up" on the screen, for a turn and a tilt in degrees */
function eyeOf(turn: number, tilt: number) {
  const t = (turn * Math.PI) / 180, p = (tilt * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t), cp = Math.cos(p), sp = Math.sin(p);
  const c: V3 = [cp * ct, cp * st, sp], right: V3 = [-st, ct, 0], up: V3 = [-sp * ct, -sp * st, cp];
  const see = (q: V3): [number, number] => { const k = (EYE / (EYE - dot(q, c))) * UNIT; return [r1(W / 2 + dot(q, right) * k), r1(H / 2 - dot(q, up) * k)]; };
  return { c, see };
}
/** the part of a line that's inside the box */
function clip(p: V3, d: V3): [V3, V3] | null {
  let lo = -99, hi = 99;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (Math.abs(p[i]) > B + 1e-9) return null; continue; }
    const s = (-B - p[i]) / d[i], e = (B - p[i]) / d[i];
    lo = Math.max(lo, Math.min(s, e)); hi = Math.min(hi, Math.max(s, e));
  }
  return hi - lo > 1e-6 ? [at(p, d, lo), at(p, d, hi)] : null;
}
const EDGES = [0, 1, 2].flatMap((i) => [-B, B].flatMap((s) => [-B, B].map((t) => {
  const p: V3 = [0, 0, 0], q: V3 = [0, 0, 0];
  p[i] = -B; q[i] = B; p[(i + 1) % 3] = q[(i + 1) % 3] = s; p[(i + 2) % 3] = q[(i + 2) % 3] = t;
  return [p, q] as [V3, V3];
})));
/** where the plane with this normal cuts the box, corner after corner */
function cut(n: V3): V3[] {
  // an edge gives the point where it passes through the plane, or a corner that lies exactly on it (once, though three edges end there)
  const all = EDGES.flatMap(([p, q]) => { const a = dot(p, n), b = dot(q, n); return a * b < 0 ? [at(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], a / (a - b))] : [...(a ? [] : [p]), ...(b ? [] : [q])]; });
  const pts = all.filter((p, i) => all.findIndex((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-9) === i);
  const e = pts[0], f = cross(n, e);
  return pts.sort((p, q) => Math.atan2(dot(p, f) / Math.sqrt(dot(f, f)), dot(p, e) / Math.sqrt(dot(e, e))) - Math.atan2(dot(q, f) / Math.sqrt(dot(f, f)), dot(q, e) / Math.sqrt(dot(e, e))));
}
type Spot = [number, number];
/** half the width and half the height a name takes up on the screen */
const roomOf = (text: string): Spot => [4 + text.length * 5, 9];
const amount = (x: number, letter: string) => `${short(x)}${letter}`;
/** what gets a name: u and v, and the bold arrows as well when they're not just u and v */
function toName(a: number, b: number, u: V3, v: V3, n?: V3): [string, V3][] {
  const own = (x: number) => x !== 0 && x !== 1;
  return [
    ...(own(a) ? [[amount(a, "u"), mix(v, a, 0, u)]] : []), ...(own(b) ? [[amount(b, "v"), mix(v, 0, b, u)]] : []),
    ["u", u], ["v", v], ...(n ? [["n", n]] : []), ["x", [B, 0, 0]], ["y", [0, B, 0]], ["z", [0, 0, B]],
  ] as [string, V3][];
}
/** where the names go: just past their tips, and a step aside when another name, a tip or the black point is in the way */
function placeNames(see: (q: V3) => Spot, wanted: [string, V3][], keep: V3[]): [string, Spot][] {
  const [x0, y0] = see([0, 0, 0]), tips = keep.map(see), done: [string, Spot][] = [];
  for (const [text, tip] of wanted) {
    const [x, y] = see(tip), way = Math.atan2(y - y0, x - x0), [w, h] = roomOf(text);
    const spots = [10, 20, 32, 46].flatMap((gap) => [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2].map((side) => {
      const c = Math.cos(way + side), s = Math.sin(way + side);
      return [Math.max(w + 2, Math.min(W - w - 2, x + (gap + w) * c)), Math.max(h + 2, Math.min(H - h - 2, y + (gap + h) * s))] as Spot;
    }));
    // how far apart the boxes are: below 0 they overlap
    const room = (s: Spot) => Math.min(
      ...tips.map(([p, q]) => Math.max(Math.abs(p - s[0]) - w - 5, Math.abs(q - s[1]) - h - 5)),
      ...done.map(([other, [p, q]]) => Math.max(Math.abs(p - s[0]) - w - roomOf(other)[0], Math.abs(q - s[1]) - h - roomOf(other)[1])),
    );
    done.push([text, spots.find((s) => room(s) >= 1) ?? spots.reduce((p, q) => (room(q) > room(p) ? q : p))]);
  }
  return done;
}
const say3 = (p: V3) => `(${p.map((x) => signed(x, 2).replace(/\.?0+$/, "") || "0").join(", ")})`;
const short = (x: number) => signed(x, 2).replace(/\.?0+$/, "") || "0";

export function SpanPlaneLab({ normal = false }: { normal?: boolean }) {
  const [k, setK] = useState<"own" | "inside" | "line">("own");
  const [show, setShow] = useState<"one" | "many" | "all">("all");
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [which, setWhich] = useState<"sheet" | "leaning" | "floor">("sheet");
  const [turn, setTurn] = useState(normal ? 25 : OPEN);
  const [tilt, setTilt] = useState(TILT);
  const last = useRef<[number, number] | null>(null), run = useRef(0);
  useEffect(() => () => cancelAnimationFrame(run.current), []);

  const u = normal ? PLANES[which][0] : U, v = normal ? PLANES[which][1] : VS[k], most = normal ? 1 : MOST;
  const n = useMemo(() => (normal ? PLANES[which][2] : cross(U, VS[k])), [k, normal, which]), flat = dot(n, n) < 1e-9;
  const { c, see } = eyeOf(turn, tilt), P = (q: V3) => see(q).join(" ");
  const seg = (p: V3, q: V3) => `M${P(p)}L${P(q)}`;
  const mine = mix(v, a, b, u), au = mix(v, a, 0, u), bv = mix(v, 0, b, u), sheet = show === "all" && !flat;

  const edgeOn = () => {
    const there = along(n), goal = there.turns.sort((p, q) => Math.abs(p - turn) - Math.abs(q - turn))[0] ?? turn, down = there.tilt;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setTurn(goal); setTilt(down); return; }
    const t0 = performance.now(), from = turn, tilt0 = tilt;
    const tick = (now: number) => {
      const s = Math.min(1, (now - t0) / 900), e = s * s * (3 - 2 * s);
      setTurn(Math.round((from + (goal - from) * e) * 10) / 10); setTilt(tilt0 + (down - tilt0) * e);
      if (s < 1) run.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(run.current);
    run.current = requestAnimationFrame(tick);
  };

  // the sheet hides what lies behind it, so everything else is split where it passes through 0 or through the sheet
  const front = (p: V3) => !sheet || dot(p, n) * dot(c, n) >= 0;
  const parts = EDGES.flatMap(([p, q]) => {
    const s = dot(p, n), t = dot(q, n);
    if (!sheet || s * t >= 0) return [{ d: seg(p, q), f: front([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]) }];
    const m = at(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], s / (s - t));
    return [{ d: seg(p, m), f: front(p) }, { d: seg(m, q), f: front(q) }];
  });
  const halves = [0, 1, 2].flatMap((i) => [1, -1].map((s) => { const e: V3 = [0, 0, 0]; e[i] = s * B; return { d: seg([0, 0, 0], e), f: front(e) }; }));
  const wire = (f: boolean) => (
    <g>
      <path d={parts.filter((x) => x.f === f).map((x) => x.d).join("")} fill="none" stroke="var(--border-strong)" strokeWidth={1.2} />
      <path d={halves.filter((x) => x.f === f).map((x) => x.d).join("")} fill="none" stroke="var(--muted)" strokeWidth={1.6} />
    </g>
  );
  const lines = sheet ? [-3, -2, -1, 0, 1, 2, 3].flatMap((g) => [clip(mix(v, g, 0, u), v), clip(mix(v, 0, g, u), u)]).filter((x): x is [V3, V3] => !!x) : [];
  // `side` moves an arrow a few pixels aside, for the case where v lies on the line of u
  const arrow = (to: V3, ink: string, { dashes, pale, side = 0 }: { dashes?: string; pale?: boolean; side?: number } = {}) => {
    const [x0, y0] = see([0, 0, 0]), [x9, y9] = see(to), d = Math.hypot(x9 - x0, y9 - y0);
    if (d < 6) return null;
    const ux = (x9 - x0) / d, uy = (y9 - y0) / d, L = Math.min(pale ? 10 : 14, d * 0.6);
    const [x1, y1, x2, y2] = [x0 - uy * side, y0 + ux * side, x9 - uy * side, y9 + ux * side];
    return <g opacity={pale ? 0.5 : 1}><line x1={r1(x1)} y1={r1(y1)} x2={r1(x2 - ux * L * 0.8)} y2={r1(y2 - uy * L * 0.8)} stroke={ink} strokeWidth={pale ? 2 : 4.5} strokeDasharray={dashes} /><path d={`M${r1(x2)} ${r1(y2)}L${r1(x2 - ux * L - uy * L * 0.5)} ${r1(y2 - uy * L + ux * L * 0.5)}L${r1(x2 - ux * L + uy * L * 0.5)} ${r1(y2 - uy * L - ux * L * 0.5)}Z`} fill={ink} /></g>;
  };
  const names = placeNames(see, toName(a, b, u, v, normal ? n : undefined), [mine, u, v, au, bv, ...(normal ? [n] : [])]);
  // the small square that marks a right angle, between the normal and a direction in the plane
  const corner = (d: V3) => { const p = 0.42 / Math.sqrt(dot(n, n)), q = 0.42 / Math.sqrt(dot(d, d)); return `M${P(at([0, 0, 0], n, p))}L${P(at(at([0, 0, 0], n, p), d, q))}L${P(at([0, 0, 0], d, q))}`; };
  const name = (text: string, [x, y]: [number, number], ink = "var(--ink)", size = 19) => <text key={text} x={r1(x)} y={r1(y + size * 0.34)} fontSize={size} fontWeight={700} textAnchor="middle" fill={ink} style={{ paintOrder: "stroke", stroke: "var(--ground, var(--surface))", strokeWidth: 5, strokeLinejoin: "round" }}>{text}</text>;
  const marks = show === "many" ? AMOUNTS.map(([p, q]) => mix(v, p, q)) : [];

  return (
    <LabBox accent="var(--c-fundamentals)">
      <div style={{ display: "grid", gap: 10 }}>
        {normal ? <Choose label="the plane" options={EQUATIONS} value={which} onChange={setWhich} /> : <>
          <Choose label="the second vector" options={NAMES} value={k} onChange={setK} />
          <Choose label="what to draw" options={SHOW} value={show} onChange={setShow} />
        </>}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} data-still role="img" aria-label={`u = ${say3(u)} and v = ${say3(v)} from the origin, in a box${normal ? `, with the arrow n = ${say3(n)} at 90 degrees to both` : ""}${show === "all" ? `, with ${flat ? "the line" : "the sheet"} they reach` : ""}`}
        style={{ width: "100%", maxWidth: 470, height: "auto", display: "block", margin: "6px auto 0", touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none" }}
        onPointerDown={(e) => { cancelAnimationFrame(run.current); e.currentTarget.setPointerCapture(e.pointerId); last.current = [e.clientX, e.clientY]; }}
        onPointerMove={(e) => {
          if (!last.current) return;
          const [dx, dy] = [e.clientX - last.current[0], e.clientY - last.current[1]];
          last.current = [e.clientX, e.clientY];
          setTurn((t) => Math.round(((t - dx * 0.5 + 360) % 360) * 10) / 10);
          setTilt((t) => Math.max(5, Math.min(45, t + dy * 0.35)));
        }}
        onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }}>
        {sheet && wire(false)}
        {sheet && <path d={`M${cut(n).map(P).join("L")}Z`} fill={`color-mix(in srgb, ${SI} 34%, var(--surface))`} fillOpacity={0.86} stroke={SI} strokeWidth={2.4} strokeLinejoin="round" />}
        {sheet && <path d={lines.map(([p, q]) => seg(p, q)).join("")} fill="none" stroke={SI} strokeWidth={1.1} />}
        {show === "all" && flat && <path d={seg([-B, 0, -B], [B, 0, B])} stroke={SI} strokeWidth={7} strokeLinecap="round" />}
        {wire(true)}
        <g fill={SI} stroke="var(--surface)" strokeWidth={0.8}>{marks.map((q, i) => { const [x, y] = see(q); return <circle key={i} cx={x} cy={y} r={3.6} />; })}</g>
        {!flat && <path d={seg(au, mine)} stroke={VI} strokeWidth={2.2} strokeDasharray="6 5" />}
        {!flat && <path d={seg(bv, mine)} stroke={UI} strokeWidth={2.2} strokeDasharray="6 5" />}
        {normal && <path d={corner(mix(v, a || 1, 0, u)) + corner(mix(v, 0, b || 1, u))} fill="none" stroke="var(--ink)" strokeWidth={1.8} />}
        {a !== 1 && arrow(u, UI, { pale: true })}{b !== 1 && arrow(v, VI, { pale: true })}
        {arrow(au, UI, { side: flat ? 4 : 0 })}{arrow(bv, VI, { side: flat ? (a * b < 0 ? -4 : 4) : 0 })}
        {normal && arrow(n, NI, { dashes: dot(c, n) > -0.01 ? undefined : "3 5" })}
        <circle cx={see(mine)[0]} cy={see(mine)[1]} r={7.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2.2} />
        {names.map(([text, spot]) => name(text, spot, text.endsWith("u") ? UI : text.endsWith("v") ? VI : text === "n" ? NI : "var(--muted)", text.length > 1 ? 18 : 19))}
      </svg>
      <div style={{ ...row, gap: "6px 22px", marginTop: 8 }}>
        <Slider label="How much of u" show={short(a)} value={a} min={-most} max={most} step={STEP} onChange={setA} />
        <Slider label="How much of v" show={short(b)} value={b} min={-most} max={most} step={STEP} onChange={setB} />
      </div>
      <div style={{ ...row, gap: "6px 22px", marginTop: 6, alignItems: "end" }}>
        <Slider label="Turn the box (or drag it)" show={`${Math.round(turn) % 360}°`} value={turn} min={0} max={355} step={5} onChange={(x) => { cancelAnimationFrame(run.current); setTurn(x); setTilt(TILT); }} />
        <button style={{ ...doIt, opacity: flat ? 0.45 : 1 }} disabled={flat} onClick={edgeOn}>Look along the sheet</button>
      </div>
      <div style={say} role="status">
        <span style={{ color: "var(--muted)" }}>Bold arrows: your amounts of u and v. Pale arrows: u and v themselves.</span><br />
        {short(a)} · <b style={{ color: "var(--c-regression)" }}>u</b> {b < 0 ? "−" : "+"} {short(Math.abs(b))} · <b style={{ color: "var(--c-neural)" }}>v</b> = <b style={{ fontVariantNumeric: "tabular-nums" }}>{say3(mine)}</b>
        {normal && <><br /><b style={{ color: "var(--c-clustering)" }}>n</b> · {say3(mine)} = {n.map((x, i) => `${short(x)}·${mine[i] < 0 ? `(${short(mine[i])})` : short(mine[i])}`).join(" + ").replace(/\+ \u2212/g, "\u2212 ")} = <b>{short(dot(n, mine))}</b>{dot(mine, mine) > 0 ? <>, so the angle is <b>{angle(n, mine)}°</b></> : ""}
          <br />Angles between <b style={{ color: "var(--c-clustering)" }}>n</b> and the axes: <b>{angle(n, [1, 0, 0])}°</b> to x, <b>{angle(n, [0, 1, 0])}°</b> to y, <b>{angle(n, [0, 0, 1])}°</b> to z</>}
      </div>
    </LabBox>
  );
}
