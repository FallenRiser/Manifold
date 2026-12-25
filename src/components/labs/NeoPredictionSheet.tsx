"use client";

import { useEffect, useState } from "react";
import A from "@/data/neo/audit.json";
import G from "@/data/neo/gate.json";
import L from "@/data/neo/literal.json";
import { Choose, say, Slider } from "@/components/capstone/neo";

// Predictions written in act 1 and opened again at the end of act 3. They stay in this browser only.

const KEY = "manifold-neo-sheet";
const AT22 = G.find((g) => g[0] === 22)!;
type Sheet = { size: number; big: number; which: string; repeat: number };
const BLANK: Sheet = { size: 50, big: 50, which: "", repeat: 50 };
const WHICH = [["speed", "How fast it goes"], ["distance", "How near it passes"], ["neither", "Neither helps"]] as const;
const TRUE = { size: Math.round(L.hazardousBig * 100), big: Math.round(AT22[2] * 100), which: "distance", repeat: Math.round((A.shared / A.rows) * 100) };

function saved(): Sheet | null {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v.size === "number" ? v : null; } catch { return null; }
}

const LINES: { k: "size" | "big" | "repeat"; tag: string; ask: string }[] = [
  { k: "size", tag: "H1", ask: "Of all hazardous flybys, how many belong to an asteroid over 140 metres?" },
  { k: "big", tag: "H1", ask: "And of all flybys by asteroids that big, how many are hazardous?" },
  { k: "repeat", tag: "H3", ask: "How many rows belong to an asteroid that's in the file more than once?" },
];

/** mode "write": commit. mode "open": the same sheet beside the measured numbers. */
export function NeoPredictionSheet({ mode = "write" }: { mode?: "write" | "open" }) {
  const [s, setS] = useState<Sheet>(BLANK);
  const [locked, setLocked] = useState(false);
  const [late, setLate] = useState(false);
  useEffect(() => { const v = saved(); if (v) { setS(v); setLocked(true); } else if (mode === "open") setLate(true); }, [mode]);
  const set = (p: Partial<Sheet>) => setS((x) => ({ ...x, ...p }));
  const lock = () => { setLocked(true); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: they still show for this visit */ } };
  const show = mode === "open" && locked;

  return (
    <div className="not-prose">
      {late && !locked && <p style={{ margin: "0 0 12px", fontSize: 14.5, color: "var(--muted)" }}>This browser has no predictions of yours from act 1. Write them now, before you scroll.</p>}
      <div style={{ display: "grid", gap: 14 }}>
        {LINES.map(({ k, tag, ask }) => (
          <div key={k}>
            <Slider label={`${tag}. ${ask}`} show={`${s[k]}%`} value={s[k]} min={0} max={100} step={1} onChange={(v) => set({ [k]: v })} disabled={locked} />
            {show && (
              <div style={{ position: "relative", height: 34, marginTop: 4 }}>
                <span style={{ position: "absolute", inset: "7px 0 auto", height: 6, borderRadius: 3, background: "var(--surface-2)" }} />
                <span style={{ position: "absolute", top: 7, height: 6, left: `${Math.min(s[k], TRUE[k])}%`, width: `${Math.abs(s[k] - TRUE[k])}%`, background: "color-mix(in oklab, var(--mark-space) 45%, transparent)" }} />
                <span style={{ position: "absolute", top: 2, left: `calc(${TRUE[k]}% - 8px)`, width: 16, height: 16, borderRadius: 8, background: "var(--mark-neural)" }} />
                <span style={{ position: "absolute", top: 18, ...(TRUE[k] > 70 ? { right: 0 } : { left: `calc(${TRUE[k]}% - 40px)` }), fontSize: 13, fontWeight: 700, color: "var(--ink)", whiteSpace: "nowrap" }}>measured {TRUE[k]}%</span>
              </div>
            )}
          </div>
        ))}
        <div>
          <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 7 }}>H2. Among the big ones, what tells the hazardous from the harmless?</div>
          <div style={{ pointerEvents: locked ? "none" : undefined }}><Choose label="Among the big ones" options={WHICH} value={s.which} onChange={(which) => set({ which })} /></div>
          {show && <div style={{ fontSize: 14, marginTop: 8, color: "var(--ink)" }}>Measured: <b>how near it passes</b>. {s.which === "distance" ? "You called it." : s.which ? "You went the other way." : ""}</div>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
        {locked ? mode === "write" && <button className="btn" onClick={() => setLocked(false)}>Change my mind</button> : <button className="btn btn-main" onClick={lock}>{mode === "open" ? "Lock them in and open" : "Lock my predictions in"}</button>}
      </div>
      {locked && mode === "write" && <div role="status" style={say}>Locked in, and kept in this browser. You&rsquo;ll meet them again at the end of act 3, beside the real numbers.</div>}
    </div>
  );
}
