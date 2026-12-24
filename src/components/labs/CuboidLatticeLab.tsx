"use client";

import { useState } from "react";

// The eight groupings of a cube with three dimensions, and which of them to store. A question can be answered from any stored
// grouping that still has its dimensions, and it costs as many reads as that grouping has rows.

export const SIZES: Record<string, number> = { P: 20, S: 10, D: 30 };
const NAMES: Record<string, string> = { P: "product", S: "shop", D: "day" };
export const ALL = ["", "P", "S", "D", "PS", "PD", "SD", "PSD"];
export const rows = (g: string) => [...g].reduce((n, c) => n * SIZES[c], 1);
const holds = (big: string, small: string) => [...small].every((c) => big.includes(c));
/** the cheapest stored grouping that can answer g */
export const source = (g: string, stored: string[]) => stored.filter((s) => holds(s, g)).reduce((a, b) => (rows(b) < rows(a) ? b : a));
export const total = (stored: string[]) => ALL.reduce((n, g) => n + rows(source(g, stored)), 0);

const AT: Record<string, [number, number]> = { "": [200, 26], P: [70, 96], S: [200, 96], D: [330, 96], PS: [70, 170], PD: [200, 170], SD: [330, 170], PSD: [200, 240] };
const BW = 118, BH = 42;
const INK: Record<string, string> = { PSD: "var(--mark-metrics)", PS: "var(--mark-neural)", PD: "var(--mark-trees)", SD: "var(--mark-classification)", P: "var(--mark-rl)", S: "var(--mark-dimred)", D: "var(--mark-regression)", "": "var(--mark-clustering)" };
const label = (g: string) => (g === "" ? "the grand total" : [...g].map((c) => NAMES[c]).join(g.length === 2 ? " and " : ", "));
const totals = (g: string) => (g === "" ? "the grand total" : `the totals by ${label(g)}`);
const num = (n: number) => n.toLocaleString("en-US");

export function CuboidLatticeLab() {
  const [stored, setStored] = useState<string[]>(["PSD"]);
  const [hot, setHot] = useState("");
  const now = total(stored), extra = stored.length - 1;
  const flip = (g: string) => { if (g === "PSD") { setHot(g); return; } setHot(g); setStored(stored.includes(g) ? stored.filter((s) => s !== g) : [...stored, g]); };
  const from = source(hot, stored);
  return (
    <div className="not-prose">
      <svg viewBox="0 0 400 264" role="group" aria-label="the eight groupings, from all three dimensions at the bottom to the grand total at the top" style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "0 auto" }}>
        {ALL.flatMap((a) => ALL.filter((b) => b.length === a.length + 1 && holds(b, a)).map((b) => <line key={a + "-" + b} x1={AT[a][0]} y1={AT[a][1]} x2={AT[b][0]} y2={AT[b][1]} stroke="var(--border-strong)" strokeWidth={1.4} />))}
        {ALL.map((g) => {
          const [x, y] = AT[g], on = stored.includes(g), src = source(g, stored);
          return (
            <g key={g} role="button" tabIndex={0} aria-pressed={on} aria-label={`${label(g)}, ${rows(g)} rows, ${on ? "stored" : `answered from ${label(src)}`}`} style={{ cursor: "pointer" }} onClick={() => flip(g)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(g); } }}>
              <rect x={x - BW / 2} y={y - BH / 2} width={BW} height={BH} rx={9} fill={on ? `color-mix(in srgb, ${INK[g]} 30%, var(--surface))` : "var(--surface)"} stroke={INK[src]} strokeWidth={on ? 3 : 1.8} strokeDasharray={on ? undefined : "5 4"} />
              <text x={x} y={y - 3} fontSize={15.5} fontWeight={650} textAnchor="middle" fill="var(--ink)">{g === "PSD" ? "all three" : g.length === 2 ? [...g].map((c) => NAMES[c]).join(" · ") : g ? label(g) : "grand total"}</text>
              <text x={x} y={y + 14} fontSize={15.5} textAnchor="middle" fill="var(--muted)">{num(rows(g))}{rows(g) === 1 ? " row" : " rows"}</text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 10 }}>
        <button className="btn" disabled={!extra} onClick={() => { setStored(["PSD"]); setHot(""); }}>Store only the base</button>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>Solid: stored. Dashed: answered from the stored one with the same colour.</span>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>Each of the eight asked once: <b>{num(now)}</b> rows read. With the base alone it would be {num(total(["PSD"]))}.</div>
        <div>Stored besides the base: {extra ? `${stored.filter((g) => g !== "PSD").map(label).join("; ")} (${num(stored.filter((g) => g !== "PSD").reduce((n, g) => n + rows(g), 0))} more rows)` : "nothing"}.</div>
        <div>A question for {totals(hot)} reads <b>{from === hot ? "exactly those" : totals(from)}</b>: {num(rows(from))} {rows(from) === 1 ? "row" : "rows"}.</div>
      </div>
    </div>
  );
}
