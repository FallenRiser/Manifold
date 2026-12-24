"use client";

import { useState } from "react";

// Link customers to orders by tapping. Each rule is tested against the links on screen: data can break a
// rule, never prove one.

const LEFT = ["Ana", "Ben", "Cem", "Dia"], RIGHT = ["10", "11", "12", "13"];
const START = ["0-0", "1-1", "2-2"];
const A = "var(--c-metrics)", HOT = "var(--c-neural)";
const W = 420, H = 214, XL = 84, XR = 336;
const y = (i: number) => 32 + i * 50;

export function LinkRulesLab() {
  const [links, setLinks] = useState<string[]>(START);
  const [from, setFrom] = useState<{ side: 0 | 1; i: number } | null>(null);
  const perL = LEFT.map((_, i) => links.filter((l) => l.startsWith(`${i}-`)).length), perR = RIGHT.map((_, j) => links.filter((l) => l.endsWith(`-${j}`)).length);
  const manyL = perL.findIndex((n) => n > 1), manyR = perR.findIndex((n) => n > 1), noneL = perL.indexOf(0), noneR = perR.indexOf(0);
  const rules: [string, string | null][] = [
    ["One-to-one", manyL >= 0 ? `${LEFT[manyL]} has ${perL[manyL]} orders` : manyR >= 0 ? `order ${RIGHT[manyR]} has ${perR[manyR]} customers` : null],
    ["One customer to many orders", manyR >= 0 ? `order ${RIGHT[manyR]} has ${perR[manyR]} customers` : null],
    ["Many-to-many", null],
    ["Every order takes part", noneR >= 0 ? `order ${RIGHT[noneR]} has no customer` : null],
    ["Every customer takes part", noneL >= 0 ? `${LEFT[noneL]} has no order` : null],
  ];
  function tap(side: 0 | 1, i: number) {
    if (!from || from.side === side) return setFrom(from && from.side === side && from.i === i ? null : { side, i });
    const id = side ? `${from.i}-${i}` : `${i}-${from.i}`;
    setLinks(links.includes(id) ? links.filter((l) => l !== id) : [...links, id]);
    setFrom(null);
  }
  const dot = (side: 0 | 1, i: number, text: string) => {
    const on = from?.side === side && from.i === i, x = side ? XR : XL;
    return (
      <g key={text} role="button" tabIndex={0} aria-pressed={on} aria-label={side ? `order ${text}` : text} style={{ cursor: "pointer", outlineOffset: -3 }}
        onClick={() => tap(side, i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(side, i); } }}>
        <rect x={side ? x - 22 : 0} y={y(i) - 23} width={106} height={46} fill="transparent" />
        <circle cx={x} cy={y(i)} r={on ? 14 : 11} fill={on ? HOT : A} stroke="var(--surface)" strokeWidth={3} />
        <text x={side ? x + 20 : x - 20} y={y(i) + 5.5} fontSize={16} fontWeight={600} textAnchor={side ? "start" : "end"} fill="var(--ink)">{text}</text>
      </g>
    );
  };

  return (
    <div className="not-prose">
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 500, height: "auto", display: "block", margin: "0 auto", touchAction: "manipulation" }} role="group" aria-label="Customers on the left, orders on the right">
        {links.map((l) => { const [i, j] = l.split("-").map(Number); return <line key={l} x1={XL} y1={y(i)} x2={XR} y2={y(j)} stroke="var(--muted)" strokeWidth={3} strokeLinecap="round" />; })}
        {LEFT.map((t, i) => dot(0, i, t))}
        {RIGHT.map((t, i) => dot(1, i, t))}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between", margin: "6px 0 12px" }}>
        <span role="status" style={{ fontSize: 14, color: "var(--muted)" }}>{from ? `Now tap ${from.side ? "a customer" : "an order"} to link or unlink.` : "Tap a customer or an order."}</span>
        <button className="btn" onClick={() => { setLinks(START); setFrom(null); }}>Start over</button>
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {rules.map(([name, broken]) => (
          <div key={name} style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", alignItems: "baseline", padding: "7px 13px", borderRadius: 10, background: "var(--surface-2)", fontSize: 14.5, color: "var(--ink)" }}>
            <b style={{ color: broken ? "var(--bad)" : "var(--good)", minWidth: 62 }}>{broken ? "broken" : "holds"}</b>
            <span style={{ fontWeight: 600 }}>{name}</span>
            {broken && <span style={{ color: "var(--muted)" }}>{broken}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
