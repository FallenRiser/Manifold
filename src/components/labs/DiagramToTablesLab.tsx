"use client";

import { useState } from "react";
import { ErDraw, Outline } from "@/components/dbDraw";

// One relationship, its labels, and the fewest tables that store it without writing any fact twice.

type Kind = "1:1" | "N:1" | "M:N";
const D = "Driver: id*, name", V = "Van: plate*, model";

/** Merge the relationship into a table that has the same key, unless that would leave empty cells nobody allowed. */
export function design(kind: Kind, allDrive: boolean, allDriven: boolean, empty: boolean): { tables: string[]; why: string } {
  const own = (d: string, v: string) => `Drives: driver${d}>Driver, van${v}>Van, since`;
  if (kind === "M:N") return { tables: [D, V, own("*", "*")], why: "The key of the relationship is the pair, and no other table has that key. So it always gets its own table." };
  if (kind === "N:1") {
    if (allDrive) return { tables: [`${D}, van>Van, since`, V], why: "Each driver has exactly one van. The relationship has the same key as Driver, so it moves in there." };
    if (empty) return { tables: [`${D}, van?>Van, since?`, V], why: "Each driver has at most one van, so it still fits into Driver. Drivers without a van leave two cells empty." };
    return { tables: [D, V, own("*", "")], why: "Some drivers have no van, and empty cells aren't allowed. A table of its own holds only the links that exist." };
  }
  if (allDrive && allDriven) return { tables: ["DriverVan: id*, name, plate, model, since"], why: "Every driver has one van and every van one driver. All three have the same key, so one table is enough." };
  if (allDrive) return empty
    ? { tables: ["Van: plate*, model, driver?, name?, since?"], why: "Every driver has a van, so every driver fits into the row of that van. Vans without a driver leave three cells empty." }
    : { tables: [`${D}, van>Van, since`, V], why: "Put it on the side where everyone takes part. No cell stays empty there." };
  if (allDriven) return empty
    ? { tables: ["Driver: id*, name, plate?, model?, since?"], why: "Every van has a driver, so every van fits into that driver's row. Drivers without a van leave three cells empty." }
    : { tables: [D, `${V}, driver>Driver, since`], why: "Put it on the side where everyone takes part. No cell stays empty there." };
  return empty
    ? { tables: [`${D}, van?>Van, since?`, V], why: "Either side would do. One table for both isn't possible: a van without a driver and a driver without a van have no key in common." }
    : { tables: [D, V, own("*", "")], why: "Both sides have some that don't take part, so either foreign key would leave empty cells." };
}

const KINDS: { k: Kind; name: string }[] = [{ k: "1:1", name: "one-to-one" }, { k: "N:1", name: "one van, many drivers" }, { k: "M:N", name: "many-to-many" }];

export function DiagramToTablesLab() {
  const [kind, setKind] = useState<Kind>("N:1");
  const [allDrive, setA] = useState(true);
  const [allDriven, setB] = useState(false);
  const [empty, setEmpty] = useState(false);
  const { tables, why } = design(kind, allDrive, allDriven, empty);
  const [a, b] = kind === "1:1" ? ["1", "1"] : kind === "N:1" ? ["N", "1"] : ["M", "N"];
  const box = (on: boolean, set: (v: boolean) => void, text: string) => (
    <label style={{ display: "flex", gap: 9, alignItems: "center", fontSize: 14.5, color: "var(--ink)", cursor: "pointer" }}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} style={{ width: 17, height: 17, accentColor: "var(--c-metrics)" }} />{text}
    </label>
  );
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {KINDS.map((x) => <button key={x.k} className={`pick${kind === x.k ? " on" : ""}`} style={kind === x.k ? undefined : { background: "var(--surface-2)" }} aria-pressed={kind === x.k} onClick={() => setKind(x.k)}>{x.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px" }}>
        {box(allDrive, setA, "every driver has a van")}
        {box(allDriven, setB, "every van has a driver")}
        {box(empty, setEmpty, "empty cells are allowed")}
      </div>
      <ErDraw
        h={122} max={480}
        label={`Driver ${a} to ${b} Van`}
        nodes={[["thing", "Driver", 62, 88], ["link", "drives", 210, 88], ["thing", "Van", 358, 88], ["key", "id", 30, 28], ["fact", "name", 92, 28], ["fact", "since", 210, 26], ["key", "plate", 312, 28], ["fact", "model", 384, 28]]}
        lines={[["id", "Driver"], ["name", "Driver"], ["since", "drives"], ["plate", "Van"], ["model", "Van"], ["Driver", "drives", a, allDrive && "total"], ["Van", "drives", b, allDriven && "total"]]}
      />
      <div role="status">
        <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 650, color: "var(--ink)" }}>{tables.length === 1 ? "1 table" : `${tables.length} tables`}</div>
        <Outline key={tables.join()} tables={tables} />
        <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--muted)", margin: 0 }}>{why}</p>
      </div>
    </div>
  );
}
