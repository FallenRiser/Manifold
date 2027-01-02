"use client";

import { useEffect, useMemo, useState } from "react";
import { LabBox, Choose, Plot, Tile, doIt, row, say, pct, r2 } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import data from "@/data/more/onebyone.json";

// The network of "one pixel after another", live: 64 pixels with five shades, each guessed from the ones before it
// (scripts/more_cases.py, part "onebyone").
const D = data as unknown as { levels: number; net: [number[][], number[]][]; digits: string[]; "other pictures": Record<string, number> };
const K = D.levels;
/** the chances of the five shades for pixel i, given the pixels before it */
export function odds(px: number[], i: number) {
  const x = Array.from({ length: 128 }, (_, j) => (j < 64 ? (j < i ? px[j] / (K - 1) : 0) : j - 64 === i ? 1 : 0)), [[A, a], [B, b]] = D.net;
  const h = A.map((w, r) => { let s = a[r]; for (let j = 0; j < 128; j++) if (x[j]) s += w[j] * x[j]; return s > 0 ? s : 0; }), z = B.map((w, r) => w.reduce((s, v, j) => s + v * h[j], b[r])), m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), t = e.reduce((s, v) => s + v, 0);
  return e.map((v) => v / t);
}
export const bitsOf = (px: number[]) => px.map((v, i) => -Math.log2(Math.max(1e-9, odds(px, i)[v])));
export function PixelByPixelLab() {
  const [start, setStart] = useState(-1), [seed, setSeed] = useState(4), [n, setN] = useState(0), [run, setRun] = useState(false), given = start < 0 ? 0 : 32;
  const px = useMemo(() => { const u = mulberry32(seed * 977 + 5), v = start < 0 ? [] : [...D.digits[start]].slice(0, 32).map(Number); while (v.length < 64) { const p = odds(v, v.length); let r = u(), k = 0; while (k < K - 1 && r > p[k]) r -= p[k++]; v.push(k); } return v; }, [start, seed]);
  const at = Math.max(given, n), done = at >= 64, p = done ? null : odds(px, at), bits = useMemo(() => bitsOf(px), [px]);
  useEffect(() => { if (!run) return; const h = setInterval(() => setN((v) => { const q = Math.max(given, v) + 1; if (q >= 64) setRun(false); return Math.min(64, q); }), 70); return () => clearInterval(h); }, [run, given]);
  const fresh = (s: number, k: number) => { setStart(s); setSeed(k); setN(0); setRun(true); };
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="begin with" value={start} options={[[-1, "nothing"], [0, "upper half of a 0"], [3, "of a 3"], [5, "of a 5"], [7, "of a 7"], [9, "of a 9"]] as const} onChange={(s) => fresh(s, seed)} />
      <div style={{ ...row, alignItems: "center", margin: "12px 0" }}>
        <button type="button" style={doIt} onClick={() => fresh(start, seed + 1)}>Draw another one</button>
        <button type="button" className="pick" style={{ background: "var(--surface-2)" }} onClick={() => { setRun(false); setN(Math.min(64, at + 1)); }} disabled={done}>one more pixel</button>
        <button type="button" className="pick" style={{ background: "var(--surface-2)" }} onClick={() => { setRun(false); setN(64); }} disabled={done}>to the end</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 18, alignItems: "center" }}>
        <Photo style={{ maxWidth: 200, margin: "0 auto" }} grid={Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => (r * 8 + c < at ? px[r * 8 + c] / (K - 1) : 0)))} label={`a digit, ${at} of 64 pixels drawn`} />
        <div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 4 }}>{done ? "finished" : `pixel ${at + 1}, row ${Math.floor(at / 8) + 1}: how bright?`}</div>
          <Plot h={120} label={done ? "the picture is finished" : `chances of the five shades for pixel ${at + 1}`}>{(w) => <>{(p ?? Array(K).fill(0)).map((v: number, k: number) => { const s = w / K, h = 76 * v; return <g key={k}><rect x={r2(k * s + 6)} y={r2(94 - h)} width={r2(s - 12)} height={r2(h)} rx={4} fill="var(--lab)" />{p && <text x={r2((k + 0.5) * s)} y={112} textAnchor="middle" fontSize={11.5} fill="var(--muted)">{["dark", "", "half", "", "light"][k]}</text>}{p && <text x={r2((k + 0.5) * s)} y={r2(89 - h)} textAnchor="middle" fontSize={11.5} fill="var(--ink)">{pct(v)}</text>}</g>; })}</>}</Plot>
        </div>
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="surprise so far" value={`${Math.round(bits.slice(given, at).reduce((a, b) => a + b, 0))} bits`} note="added up over all pixels it chose" /><Tile label="a real digit" value={`${Math.round(D["other pictures"]["digits it has never seen"])} bits`} note="on average, all 64" /></div>
      <div role="status" style={say}>{done ? "Every pixel was rolled, from left to right and from top to bottom. A mistake at the top can’t be taken back." : p && Math.max(...p) > 0.9 ? "Here it’s nearly certain. Most pixels at the edge are simply dark." : "Now it could go either way. Whatever it rolls, it has to live with it from here on."}</div>
    </LabBox>
  );
}
