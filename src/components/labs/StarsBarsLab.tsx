"use client";

import { useState } from "react";
import { M } from "@/components/Math";

// Sharing n identical things between k people is choosing where the k-1 bars go.
//   any share, zeros allowed: n + k - 1 places in a row, each a star or a bar
//   at least one each:        the bars must sit in different gaps between stars, n - 1 of them

const C = "var(--c-fundamentals)";
const INKS = ["var(--mark-regression)", "var(--mark-neural)", "var(--mark-clustering)", "var(--mark-trees)", "var(--mark-dimred)"];
const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : Array.from({ length: k }, (_, i) => i).reduce((a, i) => (a * (n - i)) / (i + 1), 1));
/** bars spread out to start with */
const spread = (places: number, bars: number) => Array.from({ length: bars }, (_, i) => Math.round(((i + 1) * (places + 1)) / (bars + 1)) - 1);

export function StarsBarsLab() {
  const [n, setN] = useState(8);
  const [k, setK] = useState(3);
  const [min1, setMin1] = useState(false);
  const places = min1 ? n - 1 : n + k - 1;
  const [moved, setMoved] = useState<number[] | null>(null);
  const bars = moved && moved.length === k - 1 && moved.every((b) => b < places) ? moved : spread(places, k - 1);
  const reset = (f: () => void) => { f(); setMoved(null); };

  // the star sizes each person ends up with
  const shares = Array.from({ length: k }, (_, i) => {
    const from = i === 0 ? -1 : bars[i - 1], to = i === k - 1 ? places : bars[i];
    return min1 ? to - from : to - from - 1;
  });
  function put(at: number) {
    if (bars.includes(at)) return;
    const near = bars.reduce((b, x) => (Math.abs(x - at) < Math.abs(b - at) ? x : b), bars[0]);
    setMoved(bars.map((b) => (b === near ? at : b)).sort((a, b) => a - b));
  }
  const owner = (star: number) => { let i = 0, left = star; while (left >= shares[i]) { left -= shares[i]; i++; } return i; };

  let star = -1;
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 26px", marginBottom: 14 }}>
        <label style={lab}>identical things: {n}
          <input type="range" min={5} max={12} value={n} onChange={(e) => reset(() => setN(Number(e.target.value)))} style={range} />
        </label>
        <label style={lab}>people: {k}
          <input type="range" min={2} max={5} value={k} onChange={(e) => reset(() => setK(Number(e.target.value)))} style={range} />
        </label>
      </div>
      <div className="picks" style={{ marginBottom: 18, ["--ask" as string]: C }}>
        {[false, true].map((v) => (
          <button key={String(v)} className={`pick${min1 === v ? " on" : ""}`} style={min1 === v ? undefined : { background: "var(--surface-2)" }} aria-pressed={min1 === v} onClick={() => reset(() => setMin1(v))}>
            {v ? "at least one each" : "zero is allowed"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: min1 ? 0 : 5, alignItems: "center", minHeight: 52 }}>
        {min1
          ? Array.from({ length: n }, (_, i) => (
              <span key={i} style={{ display: "inline-flex", alignItems: "center" }}>
                <Star ink={INKS[owner(i)]} />
                {i < n - 1 && (
                  <button aria-label={`gap ${i + 1}`} onClick={() => put(i)} style={gap}>
                    <i style={{ display: "block", width: 4, height: bars.includes(i) ? 38 : 10, borderRadius: 3, background: bars.includes(i) ? "var(--ink)" : "var(--border-strong)" }} />
                  </button>
                )}
              </span>
            ))
          : Array.from({ length: places }, (_, i) => {
              const bar = bars.includes(i);
              if (!bar) star++;
              return (
                <button key={i} aria-label={bar ? "bar" : "star"} onClick={() => put(i)} style={{ ...gap, width: 30 }}>
                  {bar ? <i style={{ display: "block", width: 5, height: 38, borderRadius: 3, background: "var(--ink)" }} /> : <Star ink={INKS[owner(star)]} />}
                </button>
              );
            })}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0" }}>
        {shares.map((s, i) => (
          <span key={i} style={{ fontSize: 14, padding: "5px 12px", borderRadius: 9, background: "var(--surface-2)", color: "var(--ink)" }}>
            <i style={{ display: "inline-block", width: 9, height: 9, borderRadius: 5, background: INKS[i], marginRight: 7 }} />person {i + 1} gets <b>{s}</b>
          </span>
        ))}
      </div>
      <div style={{ fontSize: 17, color: "var(--ink)", overflowX: "auto", overflowY: "hidden" }}>
        <M>{`\\binom{${min1 ? `${n}-1` : `${n}+${k}-1`}}{${k}-1} = \\binom{${places}}{${k - 1}} = ${choose(places, k - 1)}\\text{ ways}`}</M>
      </div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 6, lineHeight: 1.55 }}>
        {min1 ? `${n} stars leave ${n - 1} gaps, and the ${k - 1} bar${k > 2 ? "s" : ""} must take different ones.` : `${places} places in the row, and ${k - 1} of them hold${k > 2 ? "" : "s"} a bar.`} Press a {min1 ? "gap" : "star"} to move the nearest bar there.
      </div>
    </div>
  );
}

function Star({ ink }: { ink: string }) {
  return <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill={ink} /></svg>;
}
const lab: React.CSSProperties = { fontSize: 13.5, color: "var(--muted)", flex: "1 1 200px" };
const range: React.CSSProperties = { width: "100%", accentColor: C, marginTop: 4 };
const gap: React.CSSProperties = { width: 18, height: 44, padding: 0, border: 0, background: "transparent", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" };
