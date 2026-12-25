"use client";

import { useState } from "react";
import D from "@/data/neo/shapes.json";
import { Choose, Plot, r2, say } from "@/components/capstone/neo";

// Three columns, four things you could do to each, and the skew that comes out. The reader keeps one per column.

type Col = keyof typeof D;
type How = "raw" | "root" | "log" | "square";
const COLS: [Col, string][] = [["absolute_magnitude", "Magnitude H"], ["relative_velocity", "Speed"], ["miss_distance", "Miss distance"]];
const HOWS: [How, string][] = [["square", "Square it"], ["raw", "Leave it alone"], ["root", "Square root"], ["log", "Log"]];
const word = (s: number) => (Math.abs(s) < 0.25 ? "about even" : s > 0 ? "a long tail to the right" : "a long tail to the left");

export function NeoShapeLab() {
  const [col, setCol] = useState<Col>("relative_velocity");
  const [how, setHow] = useState<How>("raw");
  const [kept, setKept] = useState<Partial<Record<Col, How>>>({});
  const { skew, bins } = D[col][how], tilt = Math.max(-1, Math.min(1, skew / 2.6));
  const best = (c: Col) => HOWS.map(([k]) => k).reduce((a, b) => (Math.abs(D[c][b].skew) < Math.abs(D[c][a].skew) ? b : a));

  return (
    <div className="not-prose">
      <Choose label="Column" options={COLS} value={col} onChange={(c) => { setCol(c); setHow(kept[c] ?? "raw"); }} />
      <Plot h={232} style={{ marginTop: 14 }} label={`${COLS.find((c) => c[0] === col)![1]}, ${HOWS.find((h) => h[0] === how)![1].toLowerCase()}: skew ${skew}`}>
        {(w) => {
          const bw = w / bins.length, cx = w / 2, arm = Math.min(150, w * 0.36);
          return (
            <>
              {bins.map((v, i) => <rect key={i} x={r2(i * bw + 1)} y={r2(160 - v * 150)} width={r2(bw - 2)} height={r2(Math.max(1, v * 150))} rx={2.5} fill={Math.abs(skew) < 0.25 ? "var(--mark-good)" : "var(--mark-space)"} />)}
              <line x1={0} x2={w} y1={161} y2={161} stroke="var(--border-strong)" />
              <g transform={`translate(${r2(cx)} 194) rotate(${r2(tilt * 9)})`} style={{ transition: "transform var(--t-4) var(--spring)" }}>
                <line x1={-arm} x2={arm} y1={0} y2={0} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
                <circle cx={-arm + 8} cy={-11} r={8} fill="var(--mark-space)" /><circle cx={arm - 8} cy={-11} r={8} fill="var(--mark-space)" />
              </g>
              <path d={`M${r2(cx)} 197 l-11 20 h22z`} fill="var(--ink)" />
              <text x={r2(cx + 24)} y={216} fontSize={15} fontWeight={700} fill="var(--ink)">skew {skew > 0 ? "+" : ""}{String(skew).replace("-", "−")}</text>
            </>
          );
        }}
      </Plot>
      <div style={{ marginTop: 10 }}><Choose label="What to do to it" options={HOWS} value={how} onChange={setHow} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 14 }}>
        <button className="btn btn-main" onClick={() => setKept((k) => ({ ...k, [col]: how }))}>Keep this for {COLS.find((c) => c[0] === col)![1].toLowerCase()}</button>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>{COLS.filter(([c]) => kept[c]).map(([c, t]) => `${t}: ${HOWS.find((h) => h[0] === kept[c])![1].toLowerCase()} ${kept[c] === best(c) ? "✓" : ""}`).join(" · ")}</span>
      </div>
      <div role="status" style={say}>
        {Object.keys(kept).length === 3 ? <>All three chosen, and <b>{COLS.filter(([c]) => kept[c] === best(c)).length} of 3</b> are the most even you could get. {COLS.some(([c]) => kept[c] === "log") ? "One of yours is a log. Look at its skew again." : "Not one of them is a log."}</> : <>Skew {skew > 0 ? "+" : ""}{String(skew).replace("-", "−")}: <b>{word(skew)}</b>. Zero means balanced.</>}
      </div>
    </div>
  );
}
