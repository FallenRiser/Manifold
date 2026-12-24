"use client";

import { useState } from "react";
import { Plane, Tag, planeOf, type V } from "@/components/plane";

// The form ax² + 2bxy + cy² as a map seen from above. The curves are exact: ellipses, hyperbolas or lines along the two
// eigenvectors. The name comes from the signs of the eigenvalues, which come from the three sliders.

const P = planeOf([-3, 3], [-2.25, 2.25], 70);
const UP = "var(--mark-regression)", DOWN = "var(--mark-neural)";
const HEIGHTS = [1, 4, 9, 16, 25, 36];
const zero = (v: number) => Math.abs(v) < 1e-9;
/** whole and half numbers exactly, anything else to two places */
const half = (v: number) => zero(v * 2 - Math.round(v * 2));
const num = (v: number) => (zero(v) ? "0" : (half(v) ? String(Math.round(v * 2) / 2) : v.toFixed(2)).replace("-", "−"));
const say = (v: number) => (half(v) ? num(v) : `about ${num(v)}`);

/** the eigenvalues of (a b; b c), the larger one first, with a unit vector for each */
function eigen(a: number, b: number, c: number) {
  const mid = (a + c) / 2, d = Math.sqrt(((a - c) / 2) ** 2 + b * b), t = Math.atan2(2 * b, a - c) / 2;
  return { big: mid + d, small: mid - d, u: [Math.cos(t), Math.sin(t)] as V, w: [-Math.sin(t), Math.cos(t)] as V };
}

function name(big: number, small: number) {
  if (zero(big) && zero(small)) return "Flat everywhere. Positive and negative semidefinite at once.";
  if (zero(small)) return "A trough. Positive semidefinite.";
  if (zero(big)) return "A ridge. Negative semidefinite.";
  return small > 0 ? "A bowl. Positive definite." : big < 0 ? "A dome. Negative definite." : "A saddle. Indefinite.";
}

/** the points at height k, as a path */
function level(k: number, { big, small, u, w }: ReturnType<typeof eigen>) {
  const [l, m, e, f] = k > 0 ? [big, small, u, w] : [-small, -big, w, u], h = Math.abs(k);
  if (l < 1e-9) return "";
  const at = (s: number, t: number) => `${P.X(s * e[0] + t * f[0])} ${P.Y(s * e[1] + t * f[1])}`, A = Math.sqrt(h / l);
  if (zero(m)) return [A, -A].map((s) => `M${at(s, -9)}L${at(s, 9)}`).join("");
  const B = Math.sqrt(h / Math.abs(m)), run = (n: number, p: (i: number) => string) => `M${Array.from({ length: n }, (_, i) => p(i)).join("L")}`;
  if (m > 0) return `${run(72, (i) => at(A * Math.cos((i * Math.PI) / 36), B * Math.sin((i * Math.PI) / 36)))}Z`;
  return [1, -1].map((side) => run(61, (i) => at(side * A * Math.cosh((i - 30) * 0.13), B * Math.sinh((i - 30) * 0.13)))).join("");
}

/** the lines through the origin where the height is 0 */
function flat({ big, small, u, w }: ReturnType<typeof eigen>): V[] {
  if (zero(big) && zero(small)) return [];
  if (zero(small)) return [w];
  if (zero(big)) return [u];
  if (big < 0 || small > 0) return [];
  const p = Math.sqrt(-small), q = Math.sqrt(big), d = Math.hypot(p, q);
  return [1, -1].map((s) => [(p * u[0] + s * q * w[0]) / d, (p * u[1] + s * q * w[1]) / d]);
}

function formula(a: number, b: number, c: number) {
  const parts = ([[a, "x²"], [2 * b, "xy"], [c, "y²"]] as const).filter(([v]) => v);
  return parts.length ? parts.map(([v, x], i) => `${i ? (v < 0 ? " − " : " + ") : v < 0 ? "−" : ""}${Math.abs(v) === 1 ? "" : Math.abs(v)}${x}`).join("") : "0";
}

export function QuadraticFormLab() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(2);
  const [c, setC] = useState(2);
  const e = eigen(a, b, c), round = zero(e.big - e.small);
  const flats = flat(e);
  const spot = (v: V) => `${v.every((x) => zero(x - Math.round(x))) ? "" : "about "}±(${v.map((x) => num(Number(x.toFixed(2)))).join(", ")})`;
  const slide = (label: string, v: number, set: (x: number) => void) => (
    <label style={{ display: "block", flex: "1 1 120px", fontSize: 14.5, color: "var(--ink)" }}>{label} = <b>{num(v)}</b>
      <input type="range" min={-5} max={5} step={1} value={v} onChange={(ev) => set(Number(ev.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
  const key = (mark: React.ReactNode, text: string) => <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><svg width="26" height="14" aria-hidden="true">{mark}</svg>{text}</span>;

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>{slide("a", a, setA)}{slide("b", b, setB)}{slide("c", c, setC)}</div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "6px 22px", marginTop: 14, fontSize: 17, fontWeight: 650, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
        <span><span style={{ color: "var(--muted)", fontWeight: 400 }}>ax² + 2bxy + cy² =</span> {formula(a, b, c)}</span>
        <span role="img" aria-label={`matrix with the rows ${a}, ${b} and ${b}, ${c}`} style={{ display: "grid", gridTemplateColumns: "repeat(2, 28px)", textAlign: "center", borderInline: "2px solid var(--ink)", borderRadius: 9, padding: "1px 5px" }}>
          {[a, b, b, c].map((v, i) => <span key={i} aria-hidden="true">{num(v)}</span>)}
        </span>
      </div>
      <Plane p={P} still max={560} label={`Level curves of ${formula(a, b, c)} with the unit circle. ${name(e.big, e.small)}`}>
        {flats.map((v, i) => <path key={i} d={`M${P.X(-9 * v[0])} ${P.Y(-9 * v[1])}L${P.X(9 * v[0])} ${P.Y(9 * v[1])}`} stroke="var(--muted)" strokeWidth={2} />)}
        {HEIGHTS.map((k) => <path key={k} d={level(k, e)} fill="none" stroke={UP} strokeWidth={2.6} />)}
        {HEIGHTS.map((k) => <path key={-k} d={level(-k, e)} fill="none" stroke={DOWN} strokeWidth={2.6} strokeDasharray="8 5" />)}
        <circle cx={P.X(0)} cy={P.Y(0)} r={P.u} fill="none" stroke="var(--ink)" strokeWidth={2} />
        {!round && [1, -1].map((s) => {
          const hi: V = [s * e.u[0], s * e.u[1]], lo: V = [s * e.w[0], s * e.w[1]];
          return (
            <g key={s}>
              <circle cx={P.X(hi[0])} cy={P.Y(hi[1])} r={7.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2} />
              <circle cx={P.X(lo[0])} cy={P.Y(lo[1])} r={6.5} fill="var(--surface)" stroke="var(--ink)" strokeWidth={3} />
              <Tag p={P} at={hi} text={num(e.big)} size={18} gap={19} /><Tag p={P} at={lo} text={num(e.small)} size={18} gap={19} />
            </g>
          );
        })}
      </Plane>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", fontSize: 14, color: "var(--ink)", margin: "4px 0 11px" }}>
        {key(<path d="M1 7H25" stroke={UP} strokeWidth={3} />, "above 0, at 1, 4, 9, …")}
        {key(<path d="M1 7H25" stroke={DOWN} strokeWidth={3} strokeDasharray="7 4" />, "below 0, at −1, −4, −9, …")}
        {key(<path d="M1 7H25" stroke="var(--muted)" strokeWidth={2} />, "height 0")}
        {key(<circle cx={13} cy={7} r={6} fill="var(--ink)" />, "highest on the unit circle")}
        {key(<circle cx={13} cy={7} r={5} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2.5} />, "lowest")}
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        <b>{name(e.big, e.small)}</b>
        <div>Eigenvalues: {say(e.big)} and {say(e.small)}. {round ? `Every point of the unit circle has height ${num(e.big)}.` : `On the unit circle the height is largest at ${spot(e.u)} and smallest at ${spot(e.w)}.`}</div>
        <div style={{ color: "var(--muted)" }}>ac − b² = {num(a * c - b * b)}</div>
      </div>
    </div>
  );
}
