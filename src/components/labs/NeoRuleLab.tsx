"use client";

import { useMemo, useState } from "react";
import { useFlybys } from "@/lib/neoFlybys";
import { HAZ, metres, num, pct, Plot, r2, say, Slider } from "@/components/capstone/neo";

// Write a rule by hand. It is scored on all 22,660 test flybys while you drag, against the curve of
// the one-line rule "flag the biggest".

export function NeoRuleLab() {
  const f = useFlybys();
  const [h, setH] = useState(22);
  const [d, setD] = useState(75);
  const [v, setV] = useState(0);
  const ok = f && f !== "failed" ? f : null;

  const curve = useMemo(() => {                                // the size rule at every cut: [recall, precision]
    if (!ok) return [];
    const all = new Map<number, [number, number]>();
    for (let i = 0; i < ok.n; i++) { const k = Math.round(ok.H[i] * 10), c = all.get(k) ?? [0, 0]; c[0]++; c[1] += ok.y[i]; all.set(k, c); }
    let n = 0, t = 0;
    return [...all].sort((a, b) => a[0] - b[0]).map(([, [a, b]]) => { n += a; t += b; return [t / ok.hazards, t / n]; }).filter((p) => p[0] > 0.01);
  }, [ok]);
  const mine = useMemo(() => {
    if (!ok) return null;
    let n = 0, t = 0;
    for (let i = 0; i < ok.n; i++) if (ok.H[i] <= h && ok.miss[i] <= d && ok.speed[i] >= v * 1000) { n++; t += ok.y[i]; }
    return { n, found: t / ok.hazards, right: n ? t / n : 0 };
  }, [ok, h, d, v]);
  const same = mine && curve.find((p) => p[0] >= mine.found);

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 18px", fontSize: 13.5, color: "var(--muted)", marginBottom: 8 }}><span>↑ how often a flag is right</span><span><b style={{ color: "var(--mark-space)" }}>━</b> flag the biggest, at every size</span><span><b style={{ color: HAZ }}>●</b> your rule</span></div>
      <Plot h={270} label={mine ? `Your rule finds ${pct(mine.found)} of the hazardous flybys and is right ${pct(mine.right)} of the time` : "Loading the test flybys"}>
        {(w) => {
          const x = (a: number) => r2(46 + a * (w - 62)), y = (b: number) => r2(222 - b * 208);
          return (
            <>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => <g key={t}><line x1={46} x2={w - 16} y1={y(t)} y2={y(t)} stroke="var(--border)" /><text x={40} y={y(t) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{t * 100}%</text><text x={x(t)} y={240} textAnchor={t === 1 ? "end" : "middle"} fontSize={12} fill="var(--muted)">{t * 100}%</text></g>)}
              <text x={(46 + w - 16) / 2} y={262} textAnchor="middle" fontSize={13} fill="var(--muted)">how many of the hazards it finds</text>
              <path data-still="" d={curve.map(([a, b], i) => `${i ? "L" : "M"}${x(a)} ${y(b)}`).join("")} fill="none" stroke="var(--mark-space)" strokeWidth={3} />
              {mine && mine.n > 0 && <><circle cx={x(mine.found)} cy={y(mine.right)} r={9} fill={HAZ} stroke="var(--surface)" strokeWidth={2.5} /><text x={x(mine.found) + (mine.found > 0.7 ? -15 : 15)} y={y(mine.right) + (mine.right > 0.9 ? 18 : -10)} textAnchor={mine.found > 0.7 ? "end" : "start"} fontSize={14} fontWeight={700} fill="var(--ink)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke">your rule</text></>}
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 26px", marginTop: 8 }}>
        <Slider label="Flag it if it's at least" show={`${num(metres(h))} m wide`} value={-h} min={-27} max={-17} step={0.1} onChange={(a) => setH(r2(-a))} />
        <Slider label="and it passed within" show={d >= 75 ? "any distance" : `${d} million km`} value={d} min={2.5} max={75} step={0.5} onChange={setD} />
        <Slider label="and it went at least" show={v ? `${v},000 km/h` : "any speed"} value={v} min={0} max={120} step={5} onChange={setV} />
      </div>
      <div role="status" style={say}>
        {f === "failed" ? "The test flybys didn't load. Reload the page to try again." : !mine ? "Loading 22,660 test flybys…" : mine.n === 0 ? "Your rule flags nothing. Loosen something." : <>Flags <b>{num(mine.n)}</b> flybys, right <b>{pct(mine.right)}</b> of the time, and finds <b>{pct(mine.found)}</b> of the hazards. {same && d < 75 || v > 0 ? same ? <>Flagging the biggest until it finds as many would be right {pct(same[1])}.</> : null : null}</>}
      </div>
    </div>
  );
}
