"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";

// Two tables meet. PyTorch lines their shapes up from the right and stretches every 1. What comes out, and is it what you meant?

export type Shape = number[];
/** the shape that comes out, or null if the two don't fit */
export function meet(a: Shape, b: Shape): Shape | null {
  const n = Math.max(a.length, b.length), out: Shape = [];
  for (let i = 1; i <= n; i++) { const p = a[a.length - i] ?? 1, q = b[b.length - i] ?? 1; if (p !== q && p !== 1 && q !== 1) return null; out.unshift(Math.max(p, q)); }
  return out;
}
const CASES: { name: string; a: Shape; b: Shape; an: string; bn: string; op: string; text: string }[] = [
  { name: "a table and a row", a: [4, 6], b: [6], an: "4 pictures, 6 pixels", bn: "the mean of each pixel", op: "−", text: "Just right. The row is used for each of the 4 pictures." },
  { name: "a table and a column", a: [4, 6], b: [4, 1], an: "4 pictures, 6 pixels", bn: "the brightness of each picture", op: "÷", text: "Just right. Each picture is divided by its own number, in all 6 places." },
  { name: "a table and a list", a: [4, 6], b: [4], an: "4 pictures, 6 pixels", bn: "the brightness of each picture", op: "÷", text: "An error, and that’s lucky. The 4 meets the 6, because shapes are lined up from the right. Write b[:, None] to make it a column." },
  { name: "answers and targets", a: [4, 1], b: [4], an: "the network’s answers", bn: "the right answers", op: "−", text: "No error, and that’s the trap. Everybody is compared with everybody: 16 differences instead of 4. The loss is a number, it even falls, and the network learns nothing." },
  { name: "a list and a list", a: [4], b: [4], an: "the network’s answers", bn: "the right answers", op: "−", text: "Now it’s right: 4 differences. answers[:, 0] or answers.squeeze(1) has removed the extra 1." },
];
const show = (s: Shape) => `(${s.join(", ")}${s.length === 1 ? "," : ""})`;

function Grid({ s, ink, ghost }: { s: Shape; ink: string; ghost?: Shape | null }) {
  const full = ghost ?? s, r = full.length > 1 ? full[0] : 1, c = full[full.length - 1], own = (i: number, j: number) => (s.length > 1 ? i < s[0] : i === 0) && j < s[s.length - 1];
  return <div aria-hidden style={{ display: "grid", gridTemplateColumns: `repeat(${c}, 17px)`, gap: 3 }}>{Array.from({ length: r * c }, (_, k) => { const mine = own(Math.floor(k / c), k % c); return <span key={k} style={{ width: 17, height: 17, borderRadius: 4, background: mine ? ink : `color-mix(in srgb, ${ink} 20%, transparent)`, border: mine ? 0 : `1.5px dashed ${ink}` }} />; })}</div>;
}

export function BroadcastLab() {
  const [k, setK] = useState("0");
  const q = CASES[+k], out = meet(q.a, q.b), n = Math.max(q.a.length, q.b.length), at = (s: Shape, i: number) => s[s.length - n + i];
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="what meets what" value={k} options={CASES.map((c, i) => [String(i), c.name] as const)} onChange={setK} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 20px", alignItems: "center", margin: "18px 0 14px" }}>
        <div><Grid s={q.a} ghost={out} ink="var(--mark-regression)" /><div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6, maxWidth: 150 }}>{q.an}<br /><b style={{ color: "var(--ink)" }}>{show(q.a)}</b></div></div>
        <span style={{ fontSize: 26 }}>{q.op}</span>
        <div><Grid s={q.b} ghost={out} ink="var(--mark-data)" /><div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6, maxWidth: 150 }}>{q.bn}<br /><b style={{ color: "var(--ink)" }}>{show(q.b)}</b></div></div>
        <span style={{ fontSize: 26 }}>=</span>
        <div>{out ? <Grid s={out} ink={k === "3" ? "var(--bad)" : "var(--good)"} /> : <span style={{ fontWeight: 700, color: "var(--bad)" }}>doesn’t fit</span>}{out && <div style={{ fontSize: 13, marginTop: 6 }}><b>{show(out)}</b></div>}</div>
      </div>
      <div className="rowtable"><table aria-label="The two shapes, lined up from the right"><tbody>
        {[["left", q.a], ["right", q.b]].map(([t, s]) => <tr key={t as string}><th scope="row">{t as string}</th>{Array.from({ length: n }, (_, i) => { const v = at(s as Shape, i); return <td key={i} style={{ textAlign: "center", color: v === undefined || v === 1 ? "var(--muted)" : "var(--ink)" }}>{v === undefined ? "counts as 1" : v === 1 ? "1, stretched" : v}</td>; })}</tr>)}
        <tr><th scope="row">comes out</th>{Array.from({ length: n }, (_, i) => { const p = at(q.a, i) ?? 1, r = at(q.b, i) ?? 1, ok = p === r || p === 1 || r === 1; return <td key={i} style={{ textAlign: "center", fontWeight: 700, color: ok ? "var(--good)" : "var(--bad)" }}>{ok ? Math.max(p, r) : `${p} against ${r}`}</td>; })}</tr>
      </tbody></table></div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="numbers that come out" value={out ? out.reduce((a, b) => a * b, 1) : "none"} color={k === "3" || !out ? "var(--bad)" : undefined} /><Tile label="does PyTorch complain?" value={out ? "no" : "yes"} note={k === "3" ? "it should" : undefined} /></div>
      <div role="status" style={say}>{q.text}</div>
    </LabBox>
  );
}
