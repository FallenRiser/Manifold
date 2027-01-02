"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { LANDS, OPTS, walk, arrives, type LandName, type OptName, type P2 } from "@/lib/optim";

// Optimisers walking over a landscape seen from above. Lines join places of equal height. A page says which landscapes and
// which optimisers it wants, and where the step size starts.

const X: P2 = [-3.2, 3.2], Y: P2 = [-2.2, 2.2], W = 640, H = 440;
export const px = (x: number) => r2(((x - X[0]) / (X[1] - X[0])) * W), py = (y: number) => r2(((Y[1] - y) / (Y[1] - Y[0])) * H);

/** lines of equal height by marching squares, as one path for each height */
export function contours(f: (p: P2) => number, levels: number[], nx = 64, ny = 44) {
  const xs = Array.from({ length: nx + 1 }, (_, i) => X[0] + ((X[1] - X[0]) * i) / nx), ys = Array.from({ length: ny + 1 }, (_, j) => Y[0] + ((Y[1] - Y[0]) * j) / ny), z = xs.map((x) => ys.map((y) => f([x, y])));
  return levels.map((L) => {
    let d = "";
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut: P2[] = [];
      for (let k = 0; k < 4; k++) { const [a, b] = c[k], [p, q] = c[(k + 1) % 4], u = z[a][b] - L, v = z[p][q] - L; if (u < 0 !== v < 0) { const t = u / (u - v); cut.push([xs[a] + (xs[p] - xs[a]) * t, ys[b] + (ys[q] - ys[b]) * t]); } }
      for (let k = 0; k + 1 < cut.length; k += 2) d += `M${px(cut[k][0])} ${py(cut[k][1])}L${px(cut[k + 1][0])} ${py(cut[k + 1][1])}`;
    }
    return d;
  });
}
const LEVELS: Record<string, number[]> = { bowl: [0.1, 0.4, 0.9, 1.6, 2.5, 3.6, 5], valley: [0.1, 0.5, 1.5, 3.5, 7, 13, 22, 35], plateau: [0.1, 0.4, 0.8, 1.2, 1.5, 1.7, 1.85, 1.95], saddle: [0.02, 0.1, 0.2, 0.25, 0.4, 0.8, 1.5, 3] };
const cache: Record<string, string[]> = {};
export const linesOf = (l: string) => (cache[l] ??= contours(LANDS[l].f, LEVELS[l]));

export function Ground({ land, children, label }: { land: string; children: React.ReactNode; label: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ width: "100%", height: "auto", display: "block", background: "var(--canvas)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
      {linesOf(land).map((d, i, a) => <path key={i} d={d} fill="none" stroke="var(--border-strong)" strokeWidth={1.4} opacity={r2(1 - (0.6 * i) / a.length)} />)}
      {children}
    </svg>
  );
}
/** a run that flies off is drawn until it leaves the picture, or its zigzags would fill it */
export const until = (path: P2[]) => { const gone = path.length && Math.max(...path[path.length - 1].map(Math.abs)) > 50; const k = gone ? path.findIndex((p) => Math.abs(p[0]) > 3.4 || Math.abs(p[1]) > 2.4) : -1; return k < 0 ? path : path.slice(0, k + 1); };
const clampAll = (path: P2[]) => path.map(([x, y]) => [Math.max(-9, Math.min(9, x)), Math.max(-9, Math.min(9, y))] as P2);
export const pathD = (path: P2[]) => clampAll(path).map(([x, y], i) => `${i ? "L" : "M"}${px(x)} ${py(y)}`).join("");

export function DescentLab({ lands, opts, rate = 0.1, rates = [0.003, 2], steps = 120, at = 0, on, b1 }: { lands: LandName[]; opts: OptName[]; rate?: number; rates?: [number, number]; steps?: number; at?: number; on?: OptName[]; b1?: boolean }) {
  const [land, setLand] = useState<string>(lands[0]);
  const [lr, setLr] = useState(Math.log10(rate));
  const [k, setK] = useState(at || steps);
  const [show, setShow] = useState<OptName[]>(on ?? opts);
  const [roll, setRoll] = useState(0.9);
  const step = +(10 ** lr).toPrecision(2), L = LANDS[land];
  const runs = useMemo(() => opts.map((o) => ({ o, path: walk(L, OPTS[o].parts, { rate: step, steps, b1: roll }) })), [opts, L, step, steps, roll]);
  const seen = runs.filter((r) => show.includes(r.o));
  return (
    <LabBox accent="var(--c-data)">
      {lands.length > 1 && <Choose label="landscape" value={land} options={lands.map((l) => [l as string, LANDS[l].name] as const)} onChange={setLand} />}
      {opts.length > 1 && (
        <div className="picks" role="group" aria-label="optimisers" style={{ ["--ask" as string]: "var(--lab)", marginTop: lands.length > 1 ? 10 : 0 }}>
          {opts.map((o) => { const is = show.includes(o); return <button key={o} className="pick" aria-pressed={is} onClick={() => setShow(is ? show.filter((x) => x !== o) : [...show, o])} style={{ background: "var(--surface-2)", color: is ? "var(--ink)" : "var(--muted)", boxShadow: is ? `inset 0 0 0 2px ${OPTS[o].ink}` : undefined }}><span aria-hidden="true" style={{ display: "inline-block", width: 10, height: 10, borderRadius: 5, marginRight: 7, background: OPTS[o].ink, opacity: is ? 1 : 0.35 }} />{OPTS[o].name}</button>; })}
        </div>
      )}
      <div style={{ marginTop: 12 }}>
        <Ground land={land} label={`${L.name} from above with the paths of ${seen.map((r) => OPTS[r.o].name).join(", ")}`}>
          {seen.map(({ o, path }) => { const p = until(path).slice(0, k + 1), e = clampAll([p[p.length - 1]])[0]; return <g key={o}><path d={pathD(p)} fill="none" stroke={OPTS[o].ink} strokeWidth={2.4} strokeLinejoin="round" opacity={0.9} />{p.length < 60 && clampAll(p).map(([x, y], i) => <circle key={i} cx={px(x)} cy={py(y)} r={3} fill={OPTS[o].ink} />)}<circle cx={px(e[0])} cy={py(e[1])} r={7.5} fill={OPTS[o].ink} stroke="var(--canvas)" strokeWidth={2} /></g>; })}
          <circle cx={px(L.start[0])} cy={py(L.start[1])} r={5} fill="none" stroke="var(--ink)" strokeWidth={2} />
        </Ground>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="step size" show={step} value={lr} min={Math.log10(rates[0])} max={Math.log10(rates[1])} step={0.01} onChange={setLr} />
        <Slider label="steps taken" show={k} value={k} min={0} max={steps} step={1} onChange={setK} />
        {b1 && <Slider label="how much of the last step is kept" show={roll.toFixed(2)} value={roll} min={0} max={0.98} step={0.01} onChange={setRoll} />}
      </div>
      <div style={{ ...row, marginTop: 10 }}>
        {seen.map(({ o, path }) => { const gone = path.length <= Math.min(k, steps) || Math.max(...path[Math.min(k, path.length - 1)].map(Math.abs)) > 50, n = arrives(L, path, steps); return <Tile key={o} label={OPTS[o].name} value={gone ? "flew off" : L.f(path[Math.min(k, path.length - 1)]).toFixed(3)} color={gone ? "var(--bad)" : undefined} note={gone ? `after ${path.findIndex((p) => Math.max(...p.map(Math.abs)) > 50)} steps` : n === null ? `not down after ${steps}` : `down after ${n} steps`} />; })}
      </div>
      <div role="status" style={say}>The tiles show the height. {seen.length ? <>&ldquo;Down&rdquo; means below 0.001 and staying there.</> : "Choose an optimiser."}</div>
    </LabBox>
  );
}
