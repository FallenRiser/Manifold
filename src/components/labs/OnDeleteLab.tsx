"use client";

import { useState } from "react";
import { RowTable, Tables } from "@/components/dbDraw";

// Three tables in a chain: Customer, Orders, Line. Two ON DELETE settings, and changes that either happen
// completely or not at all.

type Act = "refuse" | "cascade" | "set null";
type Db = { customer: string[][]; orders: string[][]; line: string[][] };
const START: Db = {
  customer: [["1", "Ana"], ["2", "Ben"], ["3", "Cem"]],
  orders: [["10", "1"], ["11", "1"], ["12", "2"]],
  line: [["1", "10"], ["2", "10"], ["3", "12"]],
};
const count = (d: Db) => d.customer.length + d.orders.length + d.line.length;

/** the state after deleting these orders, or the reason why not */
function dropOrders(d: Db, gone: string[], onLine: Act): Db | string {
  const kids = d.line.filter((r) => gone.includes(r[1]));
  if (kids.length && onLine === "refuse") return `line ${kids[0][0]} still needs order ${kids[0][1]}`;
  return {
    ...d,
    orders: d.orders.filter((r) => !gone.includes(r[0])),
    line: onLine === "cascade" ? d.line.filter((r) => !gone.includes(r[1])) : d.line.map((r) => (gone.includes(r[1]) ? [r[0], "NULL"] : r)),
  };
}
export function dropCustomer(d: Db, id: string, onOrder: Act, onLine: Act): Db | string {
  const kids = d.orders.filter((r) => r[1] === id).map((r) => r[0]);
  if (kids.length && onOrder === "refuse") return `order ${kids[0]} still needs customer ${id}`;
  const next = onOrder === "cascade" ? dropOrders(d, kids, onLine) : { ...d, orders: d.orders.map((r) => (r[1] === id ? [r[0], "NULL"] : r)) };
  return typeof next === "string" ? next : { ...next, customer: next.customer.filter((r) => r[0] !== id) };
}

const ACTS: Act[] = ["refuse", "cascade", "set null"];
const text = (rows: string[][]) => rows.map((r) => r.join(" ")).join(" | ");

export function OnDeleteLab() {
  const [db, setDb] = useState(START);
  const [onOrder, setOrder] = useState<Act>("cascade");
  const [onLine, setLine] = useState<Act>("refuse");
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null);
  function run(what: string, next: Db | string) {
    if (typeof next === "string") return setSay({ ok: false, text: `${what}: refused, because ${next}. Nothing has changed.` });
    const lost = count(db) - count(next), blank = (d: Db) => [...d.orders, ...d.line].filter((r) => r[1] === "NULL").length, more = blank(next) - blank(db);
    setSay({ ok: true, text: `${what}: done. ${lost > 0 ? `${lost} row${lost > 1 ? "s" : ""} deleted in all` : "1 row added"}${more > 0 && lost > 0 ? `, ${more} cell${more > 1 ? "s" : ""} emptied` : ""}.` });
    setDb(next);
  }
  function insert(customer: string) {
    const number = String(1 + Math.max(9, ...db.orders.map((r) => Number(r[0]))));
    const known = customer === "NULL" || db.customer.some((r) => r[0] === customer);
    run(`Insert an order for customer ${customer}`, known ? { ...db, orders: [...db.orders, [number, customer]] } : `there's no customer ${customer}`);
  }
  const pick = (name: string, value: Act, set: (a: Act) => void) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 10px", alignItems: "center" }}>
      <span style={{ fontSize: 14, color: "var(--ink)", minWidth: 158 }}>{name}</span>
      <span className="picks" style={{ gap: 6, ["--ask" as string]: "var(--c-metrics)" }}>
        {ACTS.map((a) => <button key={a} className={`pick${value === a ? " on" : ""}`} style={value === a ? undefined : { background: "var(--surface-2)" }} aria-pressed={value === a} onClick={() => set(a)}>{a}</button>)}
      </span>
    </div>
  );

  return (
    <div className="not-prose">
      <div style={{ display: "grid", gap: 9 }}>
        {pick("if a customer goes, orders", onOrder, setOrder)}
        {pick("if an order goes, lines", onLine, setLine)}
      </div>
      <Tables>
        <RowTable name="Customer" cols="id* name" rows={text(db.customer)} />
        <RowTable name="Orders" cols="number* customer>" rows={text(db.orders)} />
        <RowTable name="Line" cols="id* order>" rows={text(db.line)} />
      </Tables>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        {db.customer.map(([id, name]) => <button key={id} className="btn" onClick={() => run(`Delete ${name}`, dropCustomer(db, id, onOrder, onLine))}>Delete {name}</button>)}
        {db.orders.some((r) => r[0] === "12") && <button className="btn" onClick={() => run("Delete order 12", dropOrders(db, ["12"], onLine))}>Delete order 12</button>}
        <button className="btn" onClick={() => insert("9")}>Insert an order for 9</button>
        <button className="btn" onClick={() => insert("NULL")}>Insert an order for NULL</button>
        <button className="btn btn-fam" onClick={() => { setDb(START); setSay(null); }}>Start over</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, minHeight: 44, color: say ? (say.ok ? "var(--ink)" : "var(--bad)") : "var(--muted)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13 }}>
        {say ? say.text : "Choose the two settings, then delete someone."}
      </div>
    </div>
  );
}
