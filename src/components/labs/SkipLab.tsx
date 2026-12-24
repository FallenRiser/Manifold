"use client";

import { useState } from "react";
import { GameDraw } from "@/components/gameDraw";
import { alphaBeta, everyNode, mover, parseGame, values, type Game, type Who } from "@/lib/games";

// Alpha-beta pruning, step by step, on one tree in three orders. The orders are made by sorting the children of every node by their
// true values. Every step, window and cut comes from the search itself.

export const TREE = "A(B(D(3 7) E(4 8)) C(F(5 6) G(9 1)))";
const WHO: Who[] = ["max", "min", "max"], ORCHID = "var(--c-theory)";
export type Order = "as drawn" | "best moves first" | "worst moves first";

export function reorder(t: string, how: Order): string {
  if (how === "as drawn") return t;
  const root = parseGame(t), v = values(root, WHO);
  const write = (n: Game): string => {
    if (!n.kids.length) return n.text;
    const big = (mover(n, WHO) === "max") === (how === "best moves first");
    return `${n.text}(${[...n.kids].sort((a, b) => (big ? v[b.path] - v[a.path] : v[a.path] - v[b.path])).map(write).join(" ")})`;
  };
  return write(root);
}
const show = (v: number) => (v === Infinity ? "∞" : v === -Infinity ? "−∞" : String(v));

export function SkipLab() {
  const [order, setOrder] = useState<Order>("as drawn");
  const [k, setK] = useState(0);
  const t = reorder(TREE, order), root = parseGame(t), all = alphaBeta(root, WHO), name = Object.fromEntries(everyNode(root).map((n) => [n.path, n.text]));
  const past = all.slice(0, k), now = past[past.length - 1], over = k === all.length, ends = everyNode(root).filter((n) => !n.kids.length).length;
  const seen = new Set(past.filter((e) => e.what === "leaf").map((e) => e.path)), cut = past.flatMap((e) => e.cut ?? []);
  const gone = (p: string) => cut.some((c) => p === c || p.startsWith(`${c}.`));
  const best: Record<string, number> = {};
  for (const e of past) if (e.what === "back" || e.what === "cut") best[e.path] = e.value!;
  const jump = () => { let i = k + 1; while (i < all.length && all[i - 1].what !== "leaf") i++; setK(i); };
  const window = now && <>α = <b>{show(now.alpha)}</b>, β = <b>{show(now.beta)}</b></>;
  return (
    <div className="not-prose">
      <div className="picks" style={{ ["--ask" as string]: ORCHID }}>
        {(["as drawn", "best moves first", "worst moves first"] as const).map((o) => <button key={o} className={`pick${order === o ? " on" : ""}`} style={order === o ? undefined : { background: "var(--surface-2)" }} aria-pressed={order === o} onClick={() => { setOrder(o); setK(0); }}>{o}</button>)}
      </div>
      <GameDraw t={t} who={WHO} gap={42} max={470} accent={ORCHID} cut={cut} label={`a game tree; ends looked at: ${[...seen].map((p) => name[p]).join(", ") || "none"}; skipped: ${cut.map((p) => name[p]).join(", ") || "nothing"}`}
        note={(p) => (best[p] !== undefined ? String(best[p]) : undefined)} tone={(p) => (gone(p) ? "dim" : now?.path === p ? "warm" : seen.has(p) ? "soft" : undefined)} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
        <button className="btn btn-fam" disabled={over} onClick={() => setK(k + 1)}>Next step</button>
        <button className="btn" disabled={over} onClick={jump}>Next end</button>
        <button className="btn" disabled={over} onClick={() => setK(all.length)}>Run through</button>
        <button className="btn" disabled={!k} onClick={() => setK(0)}>Start again</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, minHeight: 76 }}>
        {over ? <div><b>The game is worth {best[""]}.</b> {seen.size} of {ends} ends were looked at.</div>
          : !now ? <div>Nothing has happened yet. The number beside a node will be the best value found there so far.</div>
          : now.what === "enter" ? <div>Go to <b>{name[now.path]}</b> with {window}.</div>
          : now.what === "leaf" ? <div>Look at the end <b>{name[now.path]}</b>.</div>
          : now.what === "cut" ? <div>At {name[now.path]}: {window}. <b>α isn&rsquo;t below β any more, so the rest is skipped.</b></div>
          : <div>{name[now.path]} has found {best[now.path]} so far. There now {window}.</div>}
        {!over && <div>Ends looked at: {seen.size}.</div>}
      </div>
    </div>
  );
}
