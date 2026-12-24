"use client";

import { useState } from "react";

// A linked list the reader rewires one assignment at a time, in any order. The state is only two tables:
// where each node's `next` points, and which node each name is on. Whatever no name can reach any more is
// drawn faded, because in the program it really is gone.

type Node = string;
type State = { next: Record<Node, Node | null>; names: Record<string, Node | null> };
type Task = { title: string; goal: string; start: State; lines: { code: string; run: (s: State) => void; can: (s: State) => boolean }[]; done: (s: State) => boolean; finish: string };

const ROW = ["1", "2", "3", "4"];
const chain: State["next"] = { 1: "2", 2: "3", 3: "4", 4: null };
const walk = (s: State, from: Node | null) => { const seen: Node[] = []; for (let n = from; n && !seen.includes(n); n = s.next[n]) seen.push(n); return seen; };

const TASKS: Task[] = [
  {
    title: "insert x after p", goal: "Make the list read 1, 2, x, 3, 4.",
    start: { next: { ...chain, x: null }, names: { head: "1", p: "2", x: "x" } },
    lines: [
      { code: "p.next = x", run: (s) => { s.next[s.names.p!] = s.names.x; }, can: () => true },
      { code: "x.next = p.next", run: (s) => { s.next[s.names.x!] = s.next[s.names.p!]; }, can: () => true },
    ],
    done: (s) => walk(s, s.names.head).join("") === "12x34" && s.next[4] === null,
    finish: "Done: 1, 2, x, 3, 4. x took hold of 3 before 2 let go of it.",
  },
  {
    title: "reverse the list", goal: "Turn every arrow round. Repeat your lines until cur is None.",
    start: { next: chain, names: { prev: null, cur: "1", rest: null } },
    lines: [
      { code: "cur.next = prev", run: (s) => { s.next[s.names.cur!] = s.names.prev; }, can: (s) => !!s.names.cur },
      { code: "prev = cur", run: (s) => { s.names.prev = s.names.cur; }, can: (s) => !!s.names.cur },
      { code: "cur = rest", run: (s) => { s.names.cur = s.names.rest; }, can: (s) => !!s.names.cur },
      { code: "rest = cur.next", run: (s) => { s.names.rest = s.next[s.names.cur!]; }, can: (s) => !!s.names.cur },
    ],
    done: (s) => !s.names.cur && walk(s, s.names.prev).join("") === "4321",
    finish: "Done: 4, 3, 2, 1. cur has run off the end, and prev is the new head.",
  },
];

const BW = 46, BH = 34, GAP = 92, Y = 92;
const X = (n: Node) => (n === "x" ? 163 : 14 + ROW.indexOf(n) * GAP), yOf = (n: Node) => (n === "x" ? 16 : Y);
const list = (v: Node[]) => (v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} and ${v[v.length - 1]}`);

/** the arrow from node a to node b, and the way it points when it arrives */
function arrow(a: Node, b: Node): { d: string; tip: [number, number, number, number] } {
  const xa = X(a), xb = X(b), mid = BW / 2;
  if (a === b) return a === "x"
    ? { d: `M${xa + BW} 26 C${xa + BW + 34} 14 ${xa + BW + 34} 58 ${xa + BW + 7} 42`, tip: [xa + BW, 39, -1, -0.4] }
    : { d: `M${xa + 12} ${Y + BH} C${xa - 8} ${Y + BH + 40} ${xa + BW + 8} ${Y + BH + 40} ${xa + BW - 14} ${Y + BH + 8}`, tip: [xa + BW - 16, Y + BH, -0.3, -1] };
  if (b === "x") return { d: `M${xa + BW - 5} ${Y} L${xb + 12} ${16 + BH + 8}`, tip: [xb + 15, 16 + BH, 0.45, -1] };
  if (a === "x") return { d: `M${xa + BW - 12} ${16 + BH} L${xb + 3} ${Y - 7}`, tip: [xb + 7, Y, 0.55, 1] };
  if (ROW.indexOf(b) === ROW.indexOf(a) + 1) return { d: `M${xa + BW} ${Y + BH / 2} L${xb - 8} ${Y + BH / 2}`, tip: [xb, Y + BH / 2, 1, 0] };
  const far = Math.abs(ROW.indexOf(b) - ROW.indexOf(a)), dip = 26 + far * 12, s = xb < xa ? 1 : -1;
  return { d: `M${xa + mid - s * 6} ${Y + BH} Q${(xa + xb) / 2 + mid} ${Y + BH + dip} ${xb + mid + s * 9} ${Y + BH + 7}`, tip: [xb + mid + s * 6, Y + BH, -s * 0.5, -1] };
}

export function PointerLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [did, setDid] = useState<number[]>([]);
  const task = TASKS[pick];
  const s: State = { next: { ...task.start.next }, names: { ...task.start.names } };
  for (const i of did) task.lines[i].run(s);

  const nodes = Object.keys(s.next).sort();
  const held = new Set(Object.values(s.names).flatMap((n) => walk(s, n)));
  const lost = nodes.filter((n) => !held.has(n)), done = task.done(s);
  const loop = nodes.find((n) => held.has(n) && s.next[n] === n);
  const say = done ? task.finish
    : lost.length ? `Nothing you hold leads to ${list(lost)} any more, so ${lost.length > 1 ? "they're" : "it's"} lost.${loop ? ` And ${loop} now points to itself.` : ""} Press Back and try another order.`
    : loop ? `${loop} points to itself. Press Back and try another order.`
    : did.length ? "Nothing lost so far." : task.goal;
  const on = (n: Node) => Object.entries(s.names).filter(([, v]) => v === n).map(([k]) => k).filter((k) => k !== n);

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {TASKS.map((t, i) => (
          <button key={t.title} className={`pick${i === pick ? " on" : ""}`} style={i === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === pick} onClick={() => { setPick(i); setDid([]); }}>{t.title}</button>
        ))}
      </div>
      <svg viewBox="0 0 382 182" data-still style={{ display: "block", width: "100%", maxWidth: 500, height: "auto", margin: "0 auto" }} role="img" aria-label={`From the first name, the list reads ${walk(s, Object.values(s.names).find(Boolean) ?? null).join(", ")}.`}>
        {nodes.map((a) => {
          const b = s.next[a], dim = held.has(a) ? 1 : 0.3;
          if (!b) return <text key={`n${a}`} x={X(a) + BW + 5} y={yOf(a) + BH / 2 + 4} fontSize={13.5} fill="var(--muted)" opacity={dim}>None</text>;
          const { d, tip: [tx, ty, ux, uy] } = arrow(a, b), k = Math.hypot(ux, uy), px = ux / k, py = uy / k, f = (v: number) => Math.round(v * 10) / 10;
          return (
            <g key={`${a}${b}`} opacity={dim}>
              <path d={d} fill="none" stroke={accent} strokeWidth={2.2} />
              <path d={`M${f(tx)} ${f(ty)} L${f(tx - 9 * px - 5 * py)} ${f(ty - 9 * py + 5 * px)} L${f(tx - 9 * px + 5 * py)} ${f(ty - 9 * py - 5 * px)}Z`} fill={accent} />
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n} opacity={held.has(n) ? 1 : 0.3}>
            <rect x={X(n)} y={yOf(n)} width={BW} height={BH} rx={8} fill={n === "x" ? `color-mix(in srgb, ${accent} 22%, var(--surface))` : "var(--surface)"} stroke={accent} strokeWidth={1.8} />
            <text x={X(n) + BW / 2} y={yOf(n) + 23} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--ink)">{n}</text>
            {on(n).length > 0 && <text x={Math.max(X(n) + BW / 2 - (n === "2" && pick === 0 ? 8 : 0), on(n).join(", ").length * 4 + 2)} y={yOf(n) - 8} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="var(--c-neural)">{on(n).join(", ")}</text>}
          </g>
        ))}
      </svg>
      {pick === 1 && (
        <div style={{ fontSize: 13.5, color: "var(--muted)", textAlign: "center" }}>
          {Object.entries(s.names).filter(([, v]) => !v).map(([k]) => k).join(", ") || "none of the names"} {Object.values(s.names).filter((v) => !v).length === 1 ? "is" : "are"} None
        </div>
      )}
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "12px 0 7px" }}>Run a line. You choose the order.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {task.lines.map((l, i) => (
          <button key={l.code} className="btn btn-fam" style={{ fontFamily: "ui-monospace, monospace", fontWeight: 500 }} disabled={done || !l.can(s)} onClick={() => setDid([...did, i])}>{l.code}</button>
        ))}
        <button className="btn" disabled={!did.length} onClick={() => setDid(did.slice(0, -1))}>Back</button>
        <button className="btn" disabled={!did.length} onClick={() => setDid([])}>Restart</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", minHeight: 45 }}>{say}</div>
    </div>
  );
}

/** A plain chain for the page and its problems: list="3 8 5", with names under some of the items. */
export function Chain({ list: text, names, accent = "var(--c-metrics)", gap = 66 }: { list: string; names?: Record<string, number>; accent?: string; gap?: number }) {
  const v = text.trim().split(/\s+/), W = v.length * gap + 34, B = 38;
  return (
    <svg viewBox={`0 0 ${W} ${names ? 62 : 44}`} style={{ display: "block", width: "100%", maxWidth: Math.round(W * 1.1), height: "auto", margin: "10px 0" }} role="img" aria-label={`Linked list: ${v.join(", ")}`}>
      {v.map((x, i) => (
        <g key={i}>
          <rect x={2 + i * gap} y={4} width={B} height={34} rx={8} fill="var(--surface)" stroke={accent} strokeWidth={1.8} />
          <text x={2 + i * gap + B / 2} y={27} textAnchor="middle" fontSize={15.5} fontWeight={700} fill="var(--ink)">{x}</text>
          {i < v.length - 1
            ? <><path d={`M${2 + i * gap + B} 21 H${(i + 1) * gap - 6}`} stroke={accent} strokeWidth={2.2} /><path d={`M${(i + 1) * gap + 1} 21 l-9 -5 v10z`} fill={accent} /></>
            : <text x={8 + i * gap + B} y={25} fontSize={12.5} fill="var(--muted)">None</text>}
        </g>
      ))}
      {Object.entries(names ?? {}).map(([n, i]) => <text key={n} x={2 + i * gap + B / 2} y={56} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="var(--c-neural)">{n}</text>)}
    </svg>
  );
}
