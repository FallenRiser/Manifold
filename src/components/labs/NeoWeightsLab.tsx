"use client";

import { useMemo, useState } from "react";
import B from "@/data/neo/bench.json";
import { averagePrecision, useFlybys } from "@/lib/neoFlybys";
import { HAZ, Plot, r2, SAFE, say, Slider } from "@/components/capstone/neo";

// Logistic regression by hand: size is fixed at minus one, the reader sets the other two weights.
// The score is the real one, on all 22,660 test flybys. No straight line gets far.

const LO = 0.27, HI = 0.35;

export function NeoWeightsLab() {
  const f = useFlybys(), ok = f && f !== "failed" ? f : null;
  const [d, setD] = useState(0);
  const [v, setV] = useState(0);
  const [best, setBest] = useState(B.rule);
  const got = useMemo(() => {
    if (!ok) return null;
    const s = new Float32Array(ok.n), [mh, mv, mm] = B.mean, [sh, sv, sm] = B.sd;
    for (let i = 0; i < ok.n; i++) s[i] = -(ok.H[i] - mh) / sh + (v * (ok.speed[i] - mv)) / sv + (d * (ok.miss[i] * 1e6 - mm)) / sm;
    const cut = s.slice().sort()[Math.floor(ok.n * 0.8)];
    return { ap: averagePrecision(s, ok.y, ok.hazards), cut, s };
  }, [ok, d, v]);
  const move = (set: (a: number) => void) => (a: number) => set(a);
  const ap = got?.ap ?? B.rule;
  if (got && got.ap > best + 0.0004) setBest(got.ap);

  return (
    <div className="not-prose">
      <Plot h={248} label={`Test flybys by distance and size. The straight line flags one in five. Its PR-AUC is ${ap.toFixed(3)}`}>
        {(w) => {
          const x = (m: number) => r2(10 + (m / 75) * (w - 20)), y = (h: number) => r2(8 + ((h - 16) / 13) * 210), dots: React.ReactNode[] = [];
          if (ok && got) for (let i = 0; i < ok.n; i += 41) { const on = got.s[i] >= got.cut, hot = ok.y[i] === 1; if (ok.H[i] < 29 && ok.H[i] > 16) dots.push(<circle key={i} cx={x(ok.miss[i])} cy={y(ok.H[i])} r={hot ? 4.4 : 2.8} fill={hot ? HAZ : SAFE} opacity={on ? 1 : 0.3} />); }
          const line = (m: number) => { const [mh, , mm] = B.mean, [sh, , sm] = B.sd; return mh + sh * ((d * (m * 1e6 - mm)) / sm - (got?.cut ?? 0)); };
          return (
            <>
              <clipPath id="neo-w"><rect x={8} y={6} width={Math.max(0, w - 16)} height={214} rx={10} /></clipPath>
              <rect x={8} y={6} width={Math.max(0, w - 16)} height={214} rx={10} fill="var(--canvas)" stroke="var(--border)" />
              <g clipPath="url(#neo-w)"><g data-still="">{dots}</g>{got && <line x1={x(0)} y1={y(line(0))} x2={x(75)} y2={y(line(75))} stroke="var(--ink)" strokeWidth={3} />}</g>
              <text x={16} y={24} fontSize={12.5} fill="var(--muted)" stroke="var(--canvas)" strokeWidth={4} paintOrder="stroke">bigger ↑</text>
              <text x={w - 14} y={240} textAnchor="end" fontSize={12.5} fill="var(--muted)">passed farther away →</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 26px", margin: "6px 0 16px" }}>
        <Slider label="Weight of distance (size counts −1)" show={d.toFixed(2).replace("-", "−")} value={d} min={-1.5} max={1.5} step={0.05} onChange={move(setD)} />
        <Slider label="Weight of speed" show={v.toFixed(2).replace("-", "−")} value={v} min={-1.5} max={1.5} step={0.05} onChange={move(setV)} />
      </div>
      <Plot h={62} label="Score so far">
        {(w) => {
          const x = (s: number) => r2(8 + ((Math.max(LO, Math.min(HI, s)) - LO) / (HI - LO)) * (w - 16));
          return (
            <>
              <rect x={8} y={24} width={Math.max(0, w - 16)} height={12} rx={6} fill="var(--surface-2)" />
              <rect x={8} y={24} width={r2(Math.max(0, x(ap) - 8))} height={12} rx={6} fill="var(--mark-space)" />
              {([[B.rule, "size alone"], [B.fitted, "the fitted model"]] as const).map(([s, t], i) => <g key={t}><line x1={x(s)} x2={x(s)} y1={19} y2={41} stroke="var(--ink)" strokeWidth={2} /><text x={x(s)} y={i ? 14 : 56} textAnchor={i ? "middle" : "start"} fontSize={12.5} fill="var(--muted)">{t} {s}</text></g>)}
              {best > B.rule + 0.001 && <><path d={`M${x(best)} 38 l-6 10 h12z`} fill={HAZ} /><text x={x(best) + 11} y={56} textAnchor={x(best) > w - 100 ? "end" : "start"} dx={x(best) > w - 100 ? -22 : 0} fontSize={12.5} fill="var(--ink)">your best {best.toFixed(3)}</text></>}
            </>
          );
        }}
      </Plot>
      <div role="status" style={say}>{f === "failed" ? "The test flybys didn't load. Reload the page to try again." : !got ? "Loading 22,660 test flybys…" : <>PR-AUC <b>{ap.toFixed(3)}</b>. {ap > B.fitted + 0.001 ? "That beats the fitted model." : ap < B.rule - 0.002 ? "Worse than size alone." : ""}</>}</div>
    </div>
  );
}
