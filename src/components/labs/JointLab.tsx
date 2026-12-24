"use client";

import { useState } from "react";

// Nine cells with fixed totals. The slider moves weight between the independent table and the two tables that
// tie X and Y together as tightly as these totals allow (large with large, or large with small).

const ROW = [30, 40, 30], COL = [50, 30, 20];              // per cent
const C = "var(--mark-fundamentals)";

/** fill the table greedily, walking the columns in the given order */
function tight(order: number[]) {
  const row = [...ROW], col = [...COL], t = ROW.map(() => [0, 0, 0]);
  for (let i = 0; i < 3; i++) for (const j of order) { const v = Math.min(row[i], col[j]); t[i][j] += v; row[i] -= v; col[j] -= v; }
  return t;
}
const SAME = tight([0, 1, 2]), OPPOSITE = tight([2, 1, 0]);

export function JointLab() {
  const [tie, setTie] = useState(6);                        // -10 to 10
  const w = Math.abs(tie) / 10, end = tie >= 0 ? SAME : OPPOSITE;
  const p = ROW.map((r, i) => COL.map((c, j) => (1 - w) * ((r * c) / 100) + w * end[i][j]));
  const given = p.map((r, i) => r.map((v) => v / ROW[i]));
  const same = p[0][0] + p[1][1] + p[2][2];

  return (
    <div className="not-prose">
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>
        how they go together: <b>{tie === 0 ? "independent" : `${Math.abs(tie) === 10 ? "as tightly as possible" : Math.abs(tie) > 5 ? "strongly" : "a little"}, ${tie > 0 ? "large with large" : "large with small"}`}</b>
        <input type="range" min={-10} max={10} step={1} value={tie} onChange={(e) => setTie(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px 34px", marginTop: 16 }}>
        <div style={{ flex: "1 1 270px", minWidth: 0 }}>
          <div style={head}>the joint table, in per cent</div>
          <div style={{ display: "grid", gridTemplateColumns: "44px repeat(3, minmax(0, 1fr)) 46px", gap: 5, fontVariantNumeric: "tabular-nums" }}>
            <span />{[0, 1, 2].map((j) => <span key={j} style={label}>Y = {j}</span>)}<span style={label}>total</span>
            {p.map((row, i) => [
              <span key={`r${i}`} style={{ ...label, alignSelf: "center" }}>X = {i}</span>,
              ...row.map((v, j) => (
                <span key={`${i}${j}`} style={{ position: "relative", height: 44, borderRadius: 9, overflow: "hidden", background: "var(--surface-2)", display: "grid", placeItems: "center", font: "600 14.5px/1 ui-monospace, monospace", color: "var(--ink)" }}>
                  <i style={{ position: "absolute", inset: 0, background: C, opacity: Math.min(0.62, v / 48) }} />
                  <span style={{ position: "relative" }}>{v.toFixed(1)}</span>
                </span>
              )),
              <span key={`t${i}`} style={total}>{ROW[i]}</span>,
            ])}
            <span style={label}>total</span>{COL.map((c, j) => <span key={j} style={total}>{c}</span>)}<span style={total}>100</span>
          </div>
        </div>
        <div style={{ flex: "1 1 230px", minWidth: 0 }}>
          <div style={head}>each row, rescaled: Y once you know X</div>
          {given.map((row, i) => (
            <div key={i} style={{ marginBottom: 11 }}>
              <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 3 }}>given X = {i}</div>
              <div style={{ display: "flex", gap: 3, height: 25 }}>
                {row.map((v, j) => (
                  <span key={j} title={`Y = ${j}: ${(100 * v).toFixed(0)}%`} style={{ width: `${100 * v}%`, minWidth: 0, borderRadius: 6, overflow: "hidden", background: ["var(--mark-fundamentals)", "var(--mark-regression)", "var(--mark-neural)"][j], color: ["var(--on-fundamentals)", "var(--surface)", "var(--on-neural)"][j], font: "600 12.5px/25px ui-monospace, monospace", textAlign: "center", transition: "width var(--t-3) var(--glide)" }}>{v > 0.13 ? `${(100 * v).toFixed(0)}%` : ""}</span>
                ))}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 14, fontSize: 13, color: "var(--muted)" }}>
            {["Y = 0", "Y = 1", "Y = 2"].map((t, j) => <span key={t}><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, marginRight: 6, background: ["var(--mark-fundamentals)", "var(--mark-regression)", "var(--mark-neural)"][j] }} />{t}</span>)}
          </div>
        </div>
      </div>
      <div role="status" style={{ marginTop: 15, fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        {tie === 0 ? "All three rows have the same shape, so knowing X tells you nothing about Y." : "The rows have different shapes, so knowing X tells you something about Y."}{" "}
        P(X = Y) = <b>{same.toFixed(1)}%</b>. The totals haven&rsquo;t moved.
      </div>
    </div>
  );
}

const head: React.CSSProperties = { fontSize: 14, fontWeight: 600, color: "var(--ink)", marginBottom: 9 };
const label: React.CSSProperties = { fontSize: 13, color: "var(--muted)", textAlign: "center" };
const total: React.CSSProperties = { alignSelf: "center", textAlign: "center", font: "600 14px/1.6 ui-monospace, monospace", color: "var(--muted)" };
