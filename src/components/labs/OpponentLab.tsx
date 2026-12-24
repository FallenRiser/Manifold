"use client";

import { useState } from "react";
import { GameDraw } from "@/components/gameDraw";
import { parseGame, values, type Who } from "@/lib/games";

// Three levels, eight ends. The middle level is an opponent or a coin. Pick an end and change what it's worth. All values, the way
// that will be played and the best first move are worked out from the ends as they are.

export const CAREFUL = "A(B(D(9 3) E(1 3)) C(F(4 5) G(3 6)))";
export const COIN = "A(*B(0.5:D(9 3) 0.5:E(1 3)) *C(0.5:F(4 5) 0.5:G(3 6)))";
const WHO: Who[] = ["max", "min", "max"], ORCHID = "var(--c-theory)";
const show = (v: number) => (Math.round(v * 100) / 100).toString();

export function OpponentLab() {
  const [coin, setCoin] = useState(false);
  const [at, setAt] = useState<Record<string, number>>({});
  const [hold, setHold] = useState("0.0.0");
  const t = coin ? COIN : CAREFUL, root = parseGame(t), v = values(root, WHO, at), a = v["0"], b = v["1"];
  const way = new Set<string>();
  const walk = (path: string, n = path === "" ? root : path.split(".").reduce((g, i) => g.kids[Number(i)], root)) => {
    if (!n.kids.length) return;
    if (n.chance) { n.kids.forEach((k) => { way.add(k.path); walk(k.path, k); }); return; }
    const k = n.kids.find((c) => v[c.path] === v[n.path])!;
    way.add(k.path); walk(k.path, k);
  };
  walk("");
  return (
    <div className="not-prose">
      <div className="picks" style={{ ["--ask" as string]: ORCHID, alignItems: "center" }}>
        <span style={{ fontSize: 14, color: "var(--ink)" }}>after your move decides</span>
        {([[false, "a careful opponent"], [true, "a fair coin"]] as const).map(([c, s]) => <button key={s} className={`pick${coin === c ? " on" : ""}`} style={coin === c ? undefined : { background: "var(--surface-2)" }} aria-pressed={coin === c} onClick={() => setCoin(c)}>{s}</button>)}
      </div>
      <GameDraw t={t} who={WHO} gap={42} max={470} accent={ORCHID} label={`a game tree with three levels; the first move B is worth ${show(a)}, C is worth ${show(b)}`}
        note={(p) => (p === "" || p.split(".").length < 3 ? show(v[p]) : undefined)} text={(p) => (p.split(".").length === 3 ? show(v[p]) : undefined)}
        tone={(p) => (p === hold ? "warm" : way.has(p) || p === "" ? "soft" : undefined)} edgeTone={(p) => (way.has(p) ? "on" : undefined)} onPick={setHold} />
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>the orange end is worth <b>{show(v[hold])}</b>
        <input type="range" min={0} max={10} step={1} value={v[hold]} onChange={(e) => setAt({ ...at, [hold]: Number(e.target.value) })} style={{ width: "100%", accentColor: ORCHID, marginTop: 4 }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 8 }}>
        <button className="btn" onClick={() => setAt({})}>First values again</button>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>Tap another end to change that one.</span>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10 }}>
        <div>B is worth {show(a)}, C is worth {show(b)}. {a === b ? <b>Both moves are equally good.</b> : <>Your best move is <b>{a > b ? "B" : "C"}</b>.</>}</div>
        <div>{coin ? `On average you’ll get ${show(v[""])}. In a single game it can be more or less.` : `You’re sure of ${show(v[""])}, whatever the opponent does.`}</div>
      </div>
    </div>
  );
}
