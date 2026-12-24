"use client";

import { useState } from "react";
import { RowTable, Tables } from "@/components/dbDraw";
import { closure, cols, has, parseFds } from "@/lib/depend";

// Split a small table into two parts, join them again, and see which rows were never there. The rows decide what the join gives.
// Whether the split is safe for all data comes from the rules alone, by the closure of the shared columns.

const NAMES: Record<string, string> = { P: "pupil", I: "instrument", T: "teacher", H: "phone" };
const ORDER = "PITH", FDS = parseFds("PI -> T, T -> H");
export const ROWS = [["Ana", "piano", "Ruiz", "4471"], ["Ben", "piano", "Sato", "9034"], ["Ben", "cello", "Okafor", "8210"], ["Cem", "cello", "Okafor", "8210"]];
export const MORE = ["Dee", "viola", "Okafor", "8210"];
const CUTS = [["PI", "ITH"], ["PIT", "TH"], ["IT", "PTH"], ["PI", "TH"]];

const inOrder = (s: string) => [...ORDER].filter((c) => s.includes(c));
const words = (s: string) => inOrder(s).map((c) => NAMES[c]).join(" and ");
/** the different rows of one part */
export function project(rows: string[][], part: string): string[][] {
  const at = inOrder(part).map((c) => ORDER.indexOf(c));
  return [...new Set(rows.map((r) => at.map((i) => r[i]).join(" ")))].map((s) => s.split(" "));
}
/** both parts joined on what they share, as whole rows, each with "was it there before?" */
export function rejoin(rows: string[][], left: string, right: string): { row: string[]; old: boolean }[] {
  const L = inOrder(left), R = inOrder(right), old = new Set(rows.map((r) => r.join(" ")));
  return project(rows, left).flatMap((l) => project(rows, right).filter((r) => R.every((c, i) => !L.includes(c) || l[L.indexOf(c)] === r[i])).map((r) => {
    const row = [...ORDER].map((c) => (L.includes(c) ? l[L.indexOf(c)] : r[R.indexOf(c)]));
    return { row, old: old.has(row.join(" ")) };
  }));
}
/** what the shared columns are, what the rules make of them, and whether that covers a part */
export function judge(left: string, right: string) {
  const shared = cols([...left].filter((c) => right.includes(c)).join("")), all = closure(shared, FDS);
  return { shared, gives: [...all].filter((c) => !shared.includes(c)).join(""), covers: has(all, left) ? "left" : has(all, right) ? "right" : "" };
}

type Side = "left" | "both" | "right";
const sides = ([l, r]: string[]): Record<string, Side> => Object.fromEntries([...ORDER].map((c) => [c, l.includes(c) ? (r.includes(c) ? "both" : "left") : "right"]));

export function SplitRejoinLab() {
  const [side, setSide] = useState(() => sides(CUTS[0]));
  const [more, setMore] = useState(false);
  const rows = more ? [...ROWS, MORE] : ROWS;
  const part = (s: Side) => [...ORDER].filter((c) => side[c] === s || side[c] === "both").join("");
  const left = part("left"), right = part("right"), whole = left && right;
  const joined = whole ? rejoin(rows, left, right) : [], bad = joined.filter((j) => !j.old).length;
  const { shared, gives, covers } = judge(left, right);
  const inside = has(shared, left) ? "left" : has(shared, right) ? "right" : "";
  const why = !shared ? "Nothing is shared, so every row meets every row." : inside ? `Shared: ${words(shared)}. That's all of the ${inside} part already.`
    : `Shared: ${words(shared)}. By the rules that gives ${gives ? words(gives) : "nothing more"}, so ${covers ? `all of the ${covers} part` : "neither part completely"}.`;
  const text = (r: string[][]) => r.map((x) => x.join(" ")).join(" | ");

  return (
    <div className="not-prose" style={{ ["--ask" as string]: "var(--c-metrics)" }}>
      <div className="picks" style={{ marginBottom: 12 }}>
        {CUTS.map((c, i) => {
          const on = c[0] === left && c[1] === right;
          return <button key={i} className={`pick${on ? " on" : ""}`} style={on ? undefined : { background: "var(--surface-2)" }} aria-pressed={on} onClick={() => setSide(sides(c))}>cut {i + 1}</button>;
        })}
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {[...ORDER].map((c) => (
          <div key={c} role="group" aria-label={`Where does ${NAMES[c]} go?`} style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", alignItems: "center" }}>
            <span style={{ fontSize: 14.5, color: "var(--ink)", minWidth: 78 }}>{NAMES[c]}</span>
            <span className="picks" style={{ gap: 5 }}>
              {(["left", "both", "right"] as Side[]).map((s) => <button key={s} className={`pick${side[c] === s ? " on" : ""}`} style={{ padding: "5px 11px", ...(side[c] === s ? {} : { background: "var(--surface-2)" }) }} aria-pressed={side[c] === s} onClick={() => setSide({ ...side, [c]: s })}>{s}</button>)}
            </span>
          </div>
        ))}
      </div>
      {whole && (
        <>
          <Tables>
            <RowTable name="Left" cols={inOrder(left).map((c) => NAMES[c]).join(" ")} rows={text(project(rows, left))} />
            <RowTable name="Right" cols={inOrder(right).map((c) => NAMES[c]).join(" ")} rows={text(project(rows, right))} />
          </Tables>
          <RowTable name="Joined again" cols="before pupil instrument teacher phone" rows={text(joined.map((j) => [j.old ? "yes" : "no", ...j.row]))} tone={(r) => (r[0] === "no" ? "on" : undefined)} />
        </>
      )}
      <button className="btn btn-fam" onClick={() => setMore(!more)}>{more ? "Take Dee's row out again" : "Add a row: Dee, viola, Okafor"}</button>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13 }}>
        {!whole ? <div>One part is empty. Give each part at least one column.</div> : (
          <>
            <div><strong>{bad ? `${joined.length} rows, and ${bad} of them ${bad > 1 ? "were" : "was"} never there.` : `Exactly the ${rows.length} old rows.`}</strong></div>
            <div>{why} {covers ? "This works for any rows that obey the rules." : bad ? "" : "No rule promises this result. It's luck, and one more row can end it."}</div>
          </>
        )}
        <div style={{ color: "var(--muted)" }}>Rules: a pupil has one teacher for an instrument, and a teacher has one phone.</div>
      </div>
    </div>
  );
}
