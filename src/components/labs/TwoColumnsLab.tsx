"use client";

import { useState } from "react";
import { TruthTable } from "@/components/logicDraw";
import { M } from "@/components/Math";
import { parse, rowsOf, tex, truth } from "@/lib/logic";

// Two formulas side by side in one truth table. The rows in which they differ are tinted. Everything is worked out from the two
// formulas that are chosen.

export const CHOICES = ["P -> Q", "Q -> P", "~P -> ~Q", "~Q -> ~P", "~P | Q", "P & ~Q", "P | Q", "P <-> Q"];
const ROWS = rowsOf(["P", "Q"]), ORCHID = "var(--c-theory)";
export const differ = (f: string, g: string) => { const [a, b] = [parse(f), parse(g)]; return ROWS.filter((on) => truth(a, on) !== truth(b, on)); };

export function TwoColumnsLab() {
  const [f, setF] = useState("P -> Q");
  const [g, setG] = useState("Q -> P");
  const off = differ(f, g), count = (h: string) => ROWS.filter((on) => truth(parse(h), on)).length;
  const choice = (label: string, now: string, set: (s: string) => void) => (
    <div style={{ flex: "1 1 260px" }}>
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>{label}</div>
      <div className="picks" style={{ ["--ask" as string]: ORCHID }}>
        {CHOICES.map((c) => <button key={c} className={`pick${now === c ? " on" : ""}`} style={now === c ? undefined : { background: "var(--surface-2)" }} aria-pressed={now === c} onClick={() => set(c)}><M>{tex(c)}</M></button>)}
      </div>
    </div>
  );
  const row = (on: string[]) => `P is ${on.includes("P") ? "true" : "false"} and Q is ${on.includes("Q") ? "true" : "false"}`;
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 24px" }}>{choice("the first formula", f, setF)}{choice("the second formula", g, setG)}</div>
      <div style={{ display: "flex", justifyContent: "center" }}><TruthTable of={[f, g]} names={["P", "Q"]} mark={(on) => off.some((o) => o.join() === on.join())} accent={ORCHID} /></div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px" }}>
        {!off.length ? <div><b>They say the same.</b> Both columns agree in all four rows.</div>
          : <div><b>They&rsquo;re different</b> in {off.length} of the four rows, for instance when {row(off[0])}.</div>}
        <div>The first is true in {count(f)} rows, the second in {count(g)}.</div>
      </div>
    </div>
  );
}
