"use client";

import { useState } from "react";

// An expression is worked out one operation at a time. The reader picks the operation that can go next; a
// right pick is replaced by its value. `and` and `or` need only their left side, and may throw the right
// side away without looking at it.

type Val = number | boolean;
type Node = Val | { op: string; l: Node; r: Node };
const b = (op: string, l: Node, r: Node): Node => ({ op, l, r });
const isOp = (n: Node): n is { op: string; l: Node; r: Node } => typeof n === "object";

const PRESETS: { name: string; t: Node }[] = [
  { name: "2 + 3 * 4 ** 2 // 5", t: b("+", 2, b("//", b("*", 3, b("**", 4, 2)), 5)) },
  { name: "2 ** 3 ** 2", t: b("**", 2, b("**", 3, 2)) },
  { name: "-7 // 2 * 2 + -7 % 2", t: b("+", b("*", b("//", -7, 2), 2), b("%", -7, 2)) },
  { name: "10 - 4 - 3 == 3 and 2 < 1 or 5", t: b("or", b("and", b("==", b("-", b("-", 10, 4), 3), 3), b("<", 2, 1)), 5) },
  { name: "0 and 1 / 0 or 7", t: b("or", b("and", 0, b("/", 1, 0)), 7) },
];
const RANK: Record<string, number> = { "**": 6, "*": 5, "/": 5, "//": 5, "%": 5, "+": 4, "-": 4, "<": 3, "==": 3, and: 2, or: 1 };
const show = (v: Val) => (typeof v === "boolean" ? (v ? "True" : "False") : String(v).replace("-", "−"));
const words = (n: Node): string => (isOp(n) ? `${words(n.l)} ${n.op} ${words(n.r)}` : show(n));

function work(op: string, l: Val, r: Val): Val {
  const x = Number(l), y = Number(r);
  switch (op) {
    case "+": return x + y;
    case "-": return x - y;
    case "*": return x * y;
    case "/": return x / y;
    case "//": return Math.floor(x / y);
    case "%": return ((x % y) + y) % y;
    case "**": return x ** y;
    case "<": return x < y;
    default: return x === y;
  }
}
const lazy = (op: string) => op === "and" || op === "or";
const ready = (n: { op: string; l: Node; r: Node }) => !isOp(n.l) && (lazy(n.op) || !isOp(n.r));

/** Do the operation at `path`, and say what happened. */
function step(t: Node, path: string): { t: Node; said: string } {
  if (!isOp(t)) return { t, said: "" };
  if (path) {
    const side = path[0] as "l" | "r", s = step(t[side], path.slice(1));
    return { t: { ...t, [side]: s.t }, said: s.said };
  }
  const l = t.l as Val;
  if (lazy(t.op)) {
    const stop = t.op === "or" ? Boolean(l) : !l;
    return stop
      ? { t: l, said: `${show(l)} already decides it, so “${words(t.r)}” is never looked at. The result is ${show(l)}.` }
      : { t: t.r, said: `${show(l)} doesn’t decide it, so the result is whatever is on the right.` };
  }
  const v = work(t.op, l, t.r as Val);
  return { t: v, said: `${words(t)} is ${show(v)}.` };
}

export function EvalOrderLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [past, setPast] = useState<{ t: Node; said: string }[]>([{ t: PRESETS[0].t, said: "Click the operator that can be worked out first." }]);
  const [no, setNo] = useState("");
  const now = past[past.length - 1];
  const start = (i: number) => { setPick(i); setNo(""); setPast([{ t: PRESETS[i].t, said: "Click the operator that can be worked out first." }]); };

  /** Inside the right side of an `and` or `or` whose left side is still open? Python may never go there. */
  const tooSoon = (path: string) => {
    let n: Node = now.t;
    for (const side of path) {
      if (!isOp(n)) return "";
      if (side === "r" && lazy(n.op)) return n.op;
      n = n[side as "l" | "r"];
    }
    return "";
  };
  const click = (n: { op: string; l: Node; r: Node }, path: string) => {
    const wait = tooSoon(path);
    if (wait) { setNo(`Not yet. This is on the right of ${wait}. Python settles the left side first, and may never need this part.`); return; }
    if (ready(n)) { setPast([...past, step(now.t, path)]); setNo(""); return; }
    const side = isOp(n.l) ? n.l : n.r, inner = isOp(side) ? side.op : "";
    setNo(inner === n.op && n.op === "**" ? "Not yet. Powers group from the right, so the last one goes first."
      : RANK[inner] === RANK[n.op] ? `Not yet. ${inner} and ${n.op} are equally strong, so the one further left goes first.`
      : `Not yet. ${inner} is stronger than ${n.op}, so it goes first.`);
  };
  const draw = (n: Node, path: string): React.ReactNode =>
    !isOp(n) ? <span>{show(n)}</span> : (
      <>
        {draw(n.l, path + "l")}
        <button onClick={() => click(n, path)} aria-label={`work out ${n.op}`} style={{ font: "inherit", margin: "0 5px", padding: "3px 9px", borderRadius: 9, border: `1.5px solid ${accent}`, background: "var(--surface-2)", color: accent, cursor: "pointer" }}>{n.op}</button>
        {draw(n.r, path + "r")}
      </>
    );

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: accent }}>
        {PRESETS.map((p, i) => <button key={p.name} className={`pick${i === pick ? " on" : ""}`} style={{ fontFamily: "ui-monospace, monospace", fontSize: 13, ...(i === pick ? {} : { background: "var(--surface-2)" }) }} aria-pressed={i === pick} onClick={() => start(i)}>{p.name}</button>)}
      </div>
      <div style={{ font: "600 20px/2.1 ui-monospace, monospace", color: "var(--ink)", minHeight: 84 }}>{draw(now.t, "")}</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: no ? "var(--c-neural)" : "var(--ink)", minHeight: 46 }}>
        {no || (isOp(now.t) ? now.said : `${now.said} Nothing is left to do: ${show(now.t)}.`)}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
        <button className="btn" disabled={past.length === 1} onClick={() => { setPast(past.slice(0, -1)); setNo(""); }}>Back</button>
        <button className="btn" disabled={past.length === 1} onClick={() => start(pick)}>Restart</button>
      </div>
      <div style={{ font: "13.5px/1.8 ui-monospace, monospace", color: "var(--muted)", minHeight: 122 }}>
        {past.slice(0, -1).map((p, i) => <div key={i}>{words(p.t)}</div>)}
      </div>
    </div>
  );
}
