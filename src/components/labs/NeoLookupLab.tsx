"use client";

import { useState } from "react";
import { say } from "@/components/capstone/neo";

// Ten minutes before the file is opened. Every lookup costs time, and each trap waiting in the data is
// disarmed by exactly one of them, so the order the reader chooses matters.

const LOOK = [
  { t: "How to install the newest boosting library", m: 3, found: "It installed. You still don't know what you're predicting.", trap: -1 },
  { t: "How NASA decides that an asteroid is hazardous", m: 4, found: "Two conditions. It's about 140 metres wide or more (H of 22 or less), and its orbit comes within 0.05 AU of Earth's orbit, about 7.5 million km.", trap: 0 },
  { t: "A documentary about the Chelyabinsk meteor", m: 5, found: "Superb. That rock was about 20 metres wide and smashed windows across a city, yet it was far too small to earn the label you're predicting.", trap: -1 },
  { t: "What each column means, and in which units", m: 3, found: "absolute_magnitude is brightness, and it runs backwards: a smaller number is a bigger rock. miss_distance is the distance of one flyby, in kilometres.", trap: 1 },
  { t: "The best score anyone has posted on this file", m: 2, found: "Plenty of notebooks report over 90% accuracy. But only one row in ten is hazardous, so flagging nothing at all gets 90% too.", trap: 3 },
  { t: "Who collected this, and what gets a row", m: 3, found: "NASA's list of close approaches. An asteroid gets a new row every time it passes, so the same rock can be in there many times.", trap: 2 },
];
const TRAPS = ["Half of the answer is sitting in your columns", "The size column runs backwards", "One asteroid fills many rows", "A useless model gets 90% accuracy"];
const BUDGET = 10;

export function NeoLookupLab() {
  const [read, setRead] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const spent = read.reduce((n, i) => n + LOOK[i].m, 0), left = BUDGET - spent, safe = TRAPS.map((_, t) => read.some((i) => LOOK[i].trap === t));
  const stuck = LOOK.every((l, i) => read.includes(i) || l.m > left), count = safe.filter(Boolean).length;

  return (
    <div className="not-prose">
      <div aria-label={`${left} of ${BUDGET} minutes left`} style={{ display: "flex", gap: 4, alignItems: "center", marginBottom: 12 }}>
        {Array.from({ length: BUDGET }, (_, i) => <span key={i} style={{ flex: 1, maxWidth: 34, height: 12, borderRadius: 6, background: i < spent ? "var(--border)" : "var(--mark-space)", transition: "background-color var(--t-3)" }} />)}
        <b style={{ marginLeft: 8, fontSize: 14, color: "var(--ink)", whiteSpace: "nowrap" }}>{left} min left</b>
      </div>
      <div style={{ display: "grid", gap: 7 }}>
        {LOOK.map((l, i) => {
          const on = read.includes(i);
          return (
            <div key={l.t} style={{ borderRadius: 13, background: "var(--surface-2)", overflow: "hidden" }}>
              <button onClick={() => setRead((r) => [...r, i])} disabled={on || open || l.m > left} style={{ width: "100%", display: "flex", gap: 12, justifyContent: "space-between", textAlign: "left", padding: "10px 14px", fontSize: 14.5, color: "var(--ink)", cursor: on || open || l.m > left ? "default" : "pointer", opacity: !on && (open || l.m > left) ? 0.62 : 1 }}>
                <span style={{ fontWeight: on ? 650 : 500 }}>{l.t}</span><span style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{l.m} min</span>
              </button>
              {on && <div style={{ padding: "0 14px 12px", fontSize: 14.5, lineHeight: 1.6, color: "var(--muted)" }}>{l.found}</div>}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
        <button className="btn btn-main" disabled={open || !read.length} onClick={() => setOpen(true)}>{stuck ? "Time's up: open the file" : "That's enough: open the file"}</button>
        {read.length > 0 && <button className="btn" onClick={() => { setRead([]); setOpen(false); }}>Spend the ten minutes again</button>}
      </div>
      {open && (
        <div role="status" style={say}>
          <b>{count} of the 4 traps in this file won&rsquo;t catch you.</b>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "5px 16px", marginTop: 7 }}>
            {TRAPS.map((t, i) => <span key={t} style={{ color: safe[i] ? "var(--good)" : "var(--bad)", fontWeight: 600, fontSize: 14 }}>{safe[i] ? "✓" : "✗"} {t}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
