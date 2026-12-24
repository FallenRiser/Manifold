"use client";

import { useState } from "react";
import { NetDraw, wordsOf } from "@/components/netDraw";
import { given, parseNet, ways, type World } from "@/lib/bayes";
import { LOUD, LOUD_ROWS, LOUD_WORDS } from "@/lib/roadNet";

// Pick two ends, tap what you have seen, and see which ways between them are open. The verdict comes from the arrows alone. The two
// numbers below it come from the tables, and they agree with it: that's the whole point of the rule.

const net = parseNet(LOUD), say = wordsOf(LOUD_WORDS);
const PAIRS = ["RW", "UN", "RL", "UJ", "UW", "LN"];
const WHY = { chain: ["it passes things on", "in between, and seen"], fork: ["a common cause, not seen", "a common cause, and seen"], collider: ["a common result, and it or something below it is seen", "a common result, and not seen"] };
const pc = (v: number) => (100 * v).toFixed(1) + "%";

export function BlockedWaysLab() {
  const [pair, setPair] = useState("RW");
  const [seen, setSeen] = useState<string[]>([]);
  const [a, b] = pair, all = ways(net, a, b, seen), open = all.some((w) => w.open);
  const know: World = Object.fromEntries(seen.map((s) => [s, true]));
  const tap = (v: string) => { if (v !== a && v !== b) setSeen(seen.includes(v) ? seen.filter((x) => x !== v) : [...seen, v]); };
  const list = [...seen].sort().join(", ");
  return (
    <div className="not-prose">
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>Does one tell you anything about the other?</div>
      <div className="picks" style={{ ["--ask" as string]: "var(--c-neural)" }}>
        {PAIRS.map((p) => <button key={p} className={`pick${pair === p ? " on" : ""}`} style={pair === p ? undefined : { background: "var(--surface-2)" }} aria-pressed={pair === p} onClick={() => { setPair(p); setSeen(seen.filter((x) => !p.includes(x))); }}>{p[0]} and {p[1]}</button>)}
      </div>
      <div style={{ fontSize: 14, color: "var(--ink)", marginTop: 12 }}>Tap what you&rsquo;ve seen:</div>
      <NetDraw net={LOUD} rows={LOUD_ROWS} words={LOUD_WORDS} max={430} onPick={tap} label={`six things and who listens to whom. The question is about ${say[a]} and ${say[b]}. Seen: ${seen.map((s) => say[s]).join(", ") || "nothing"}`}
        tone={(v) => (v === a || v === b ? "warm" : seen.includes(v) ? "on" : undefined)}
        edgeTone={(u, v) => (all.some((w) => w.open && w.nodes.some((x, i) => i && ((x === v && w.nodes[i - 1] === u) || (x === u && w.nodes[i - 1] === v)))) ? "warm" : undefined)} />
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10 }}>
        {all.map((w) => (
          <div key={w.nodes.join("")} style={{ marginBottom: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>{w.nodes.map((n, i) => <span key={n}>{i ? ` ${w.arrows[i - 1]} ` : ""}{n}</span>)} <span style={{ color: w.open ? "var(--c-neural)" : "var(--muted)" }}>· {w.open ? "open" : "blocked"}</span></div>
            {w.middle.map((m) => <div key={m.v} style={{ paddingLeft: 14 }}><b>{m.v} {m.open ? "is open" : "blocks"}</b>: {WHY[m.kind][m.open ? 0 : 1]}</div>)}
          </div>
        ))}
        <div><b>{open ? `${a} and ${b} depend on each other` : `${a} and ${b} are independent`}{seen.length ? `, given ${list}` : ""}.</b></div>
        <div style={{ color: "var(--muted)" }}>The tables say: the chance of {a} is <b style={{ color: "var(--ink)" }}>{pc(given(net, a, know))}</b>{seen.length ? ` once ${list} ${seen.length > 1 ? "are" : "is"} yes` : ""}, and <b style={{ color: "var(--ink)" }}>{pc(given(net, a, { ...know, [b]: true }))}</b> if {b} is yes as well.</div>
      </div>
    </div>
  );
}
