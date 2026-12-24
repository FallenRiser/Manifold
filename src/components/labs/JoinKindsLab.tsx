"use client";

import { useState } from "react";
import { Alg, RowTable, Tables } from "@/components/dbDraw";

// Two small tables and every way to join them. The cross product shows all pairs, with the ones that fit lit
// up, so a join is visibly "the pairs that fit", and an outer join "those, plus the leftovers".

const COOK = [["1", "Ana"], ["2", "Ben"], ["4", "Dia"]], MAKES = [["1", "soup"], ["1", "pasta"], ["2", "soup"], ["5", "curry"]];
type Kind = "pairs" | "join" | "left" | "right" | "full";
const KINDS: { k: Kind; name: string; sign: string }[] = [
  { k: "pairs", name: "all pairs", sign: "Cook × Makes" }, { k: "join", name: "natural join", sign: "Cook ⋈ Makes" }, { k: "left", name: "left join", sign: "Cook ⟕ Makes" }, { k: "right", name: "right join", sign: "Cook ⟖ Makes" }, { k: "full", name: "full join", sign: "Cook ⟗ Makes" },
];

export function JoinKindsLab() {
  const [kind, setKind] = useState<Kind>("pairs");
  const fits = COOK.flatMap((c) => MAKES.filter((m) => m[0] === c[0]).map((m) => [...c, m[1]]));
  const loneC = COOK.filter((c) => !MAKES.some((m) => m[0] === c[0])), loneM = MAKES.filter((m) => !COOK.some((c) => c[0] === m[0]));
  const rows = kind === "pairs" ? COOK.flatMap((c) => MAKES.map((m) => [...c, ...m])) : [...fits, ...(kind === "left" || kind === "full" ? loneC.map((c) => [...c, "NULL"]) : []), ...(kind === "right" || kind === "full" ? loneM.map((m) => [m[0], "NULL", m[1]]) : [])];
  const text = (r: string[][]) => r.map((v) => v.join(" ")).join(" | ");
  const why = {
    pairs: <>{COOK.length} × {MAKES.length} = {rows.length} pairs. Only {fits.length} of them have the same number on both sides.</>,
    join: <>The {fits.length} pairs that fit, with the shared column written once. Dia and the curry are gone.</>,
    left: <>The {fits.length} that fit, and each row of the <em>left</em> table that found nobody. Dia is back.</>,
    right: <>The {fits.length} that fit, and each row of the <em>right</em> table that found nobody. The curry of cook 5 is back.</>,
    full: <>The {fits.length} that fit, and everyone who&rsquo;s left over on either side.</>,
  }[kind];

  return (
    <div className="not-prose">
      <Tables>
        <RowTable name="Cook" cols="cook* name" rows={text(COOK)} tone={(r) => (loneC.some((c) => c[0] === r[0]) ? undefined : "on")} />
        <RowTable name="Makes" cols="cook dish" rows={text(MAKES)} tone={(r) => (loneM.some((m) => m[0] === r[0]) ? undefined : "on")} />
      </Tables>
      <div className="picks" style={{ margin: "16px 0", ["--ask" as string]: "var(--c-metrics)" }}>
        {KINDS.map((x) => <button key={x.k} className={`pick${kind === x.k ? " on" : ""}`} style={kind === x.k ? undefined : { background: "var(--surface-2)" }} aria-pressed={kind === x.k} onClick={() => setKind(x.k)}>{x.name}</button>)}
      </div>
      <div role="status">
        <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 650, color: "var(--ink)" }}><Alg>{KINDS.find((x) => x.k === kind)!.sign}</Alg>: {rows.length} rows</div>
        <RowTable cols={kind === "pairs" ? "C.cook name M.cook dish" : "cook name dish"} rows={text(rows)} tone={(r) => (kind === "pairs" ? (r[0] === r[2] ? "on" : undefined) : r.includes("NULL") ? undefined : "on")} />
        <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--muted)", margin: 0 }}>{why}</p>
      </div>
    </div>
  );
}
