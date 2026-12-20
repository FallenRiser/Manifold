"use client";

import { useMemo, useState } from "react";
import wd from "@/data/inference/wilson.json";

// Exact coverage of three 95% intervals for a rate p measured on n cases: the plug-in (Wald), Wilson,
// and Clopper-Pearson. Coverage at p is a sum over every count k = 0..n the test set could show: the
// binomial chance of k, counted when k's interval holds p. The top panel draws that sum against p (the
// saw-tooth); the bottom panel shows the sum itself at the chosen p, one bar per count, amber where the
// count's interval misses.
//
// Data: `python scripts/inference_cases.py accuracy` (the Clopper-Pearson ends, which need beta
// quantiles; Wald and Wilson are rebuilt here from their closed forms). The script prints the curves'
// averages and minima that this lab must reproduce.

const D = wd as unknown as { ns: number[]; acc: number; cw: number; z: number; cp: Record<string, [number, number][]> };

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const fmt4 = (v: number) => v.toFixed(4);

type Method = "wald" | "wilson" | "cp";
const METHODS: { key: Method; label: string }[] = [
  { key: "wald", label: "plug-in (Wald)" },
  { key: "wilson", label: "Wilson" },
  { key: "cp", label: "Clopper–Pearson" },
];
const GRID = Array.from({ length: 999 }, (_, j) => (j + 1) / 1000);

const LOGF: number[] = [0];
for (let i = 1; i <= 500; i++) LOGF.push(LOGF[i - 1] + Math.log(i));

function pmf(n: number, p: number) {
  const lp = Math.log(p), lq = Math.log(1 - p);
  return Array.from({ length: n + 1 }, (_, k) => Math.exp(LOGF[n] - LOGF[k] - LOGF[n - k] + k * lp + (n - k) * lq));
}

function intervals(method: Method, n: number): [number[], number[]] {
  if (method === "cp") return [D.cp[String(n)].map((e) => e[0]), D.cp[String(n)].map((e) => e[1])];
  const z = D.z, lo: number[] = [], hi: number[] = [];
  for (let k = 0; k <= n; k++) {
    const ph = k / n;
    if (method === "wald") {
      const h = z * Math.sqrt(ph * (1 - ph) / n);
      lo.push(ph - h); hi.push(ph + h);
    } else {
      const c = (ph + z * z / (2 * n)) / (1 + z * z / n);
      const h = z / (1 + z * z / n) * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n));
      lo.push(c - h); hi.push(c + h);
    }
  }
  return [lo, hi];
}

function coverage(pk: number[], lo: number[], hi: number[], p: number) {
  let s = 0;
  for (let k = 0; k < pk.length; k++) if (lo[k] <= p && p <= hi[k]) s += pk[k];
  return s;
}

const PW = 600, L = 40, R = 12;
const H1 = 230, T1 = 10, B1 = H1 - 24;
const H2 = 150, T2 = 8, B2 = H2 - 22;
const Y0 = 0.5;
const YT = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
const XT = [0, 0.25, 0.5, 0.75, 1];

export default function SawtoothLab() {
  const [method, setMethod] = useState<Method>("wald");
  const [n, setN] = useState(50);
  const [pi, setPi] = useState(843);
  const p = pi / 1000;

  const [lo, hi] = useMemo(() => intervals(method, n), [method, n]);
  const curve = useMemo(() => GRID.map((g) => coverage(pmf(n, g), lo, hi, g)), [n, lo, hi]);
  const pk = useMemo(() => pmf(n, p), [n, p]);
  const here = curve[pi - 1];

  let sum = 0, minV = 2, minJ = 0, below = 0, floor = 0;
  curve.forEach((c, j) => {
    sum += c;
    if (c < minV) { minV = c; minJ = j; }
    if (c < 0.93) below++;
    if (c < Y0) floor++;
  });

  // ---- top panel: coverage against the true rate ------------------------------------------------
  const px = (v: number) => r1(L + v * (PW - L - R));
  const py = (c: number) => r1(T1 + ((1 - Math.max(c, Y0)) / (1 - Y0)) * (B1 - T1));
  const path = curve.map((c, j) => `${j ? "L" : "M"}${px(GRID[j])} ${py(c)}`).join(" ");
  const floorSegs: React.ReactNode[] = [];
  let start = -1;
  curve.forEach((c, j) => {
    const off = c < Y0;
    if (off && start < 0) start = j;
    if ((!off || j === curve.length - 1) && start >= 0) {
      const end = off ? j : j - 1;
      floorSegs.push(<line key={`f${start}`} x1={px(GRID[start])} x2={px(GRID[end])} y1={B1} y2={B1} stroke={AMBER} strokeWidth={3} />);
      start = -1;
    }
  });

  // ---- bottom panel: the chance of each count at this p -------------------------------------------
  const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
  let k0 = Math.max(0, Math.floor(mu - 5 * sd - 1)), k1 = Math.min(n, Math.ceil(mu + 5 * sd + 1));
  while (k1 - k0 < Math.min(n, 10)) { if (k0 > 0) k0--; if (k1 - k0 < Math.min(n, 10) && k1 < n) k1++; }
  const ks = Array.from({ length: k1 - k0 + 1 }, (_, i) => k0 + i);
  const pmax = Math.max(...ks.map((k) => pk[k]));
  const bw = (PW - L - R) / ks.length;
  const bars = ks.map((k, i) => {
    const ok = lo[k] <= p && p <= hi[k];
    const h = (pk[k] / pmax) * (B2 - T2);
    return (
      <rect key={k} x={r1(L + i * bw + bw * 0.12)} width={r1(Math.max(bw * 0.76, 0.6))} y={r1(B2 - h)} height={r1(h)}
        fill={ok ? "var(--muted)" : AMBER} opacity={ok ? 0.55 : 1} />
    );
  });
  const missChance = 1 - here;
  const edge = method === "wald" ? pk[0] + (n > 0 ? pk[n] : 0) : 0;

  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: `covers at p = ${p.toFixed(3)}`, v: fmt4(here), s: `misses ${fmt4(missChance)} of the time` },
    { k: "average over every rate", v: fmt4(sum / curve.length), s: "p from 0.001 to 0.999" },
    { k: "lowest", v: fmt4(minV), s: `at p = ${GRID[minJ].toFixed(3)}` },
    { k: "rates where it covers under 0.93", v: `${(below / curve.length * 100).toFixed(1)}%`, s: `of the ${curve.length} rates` },
  ];
  const notes: string[] = [
    `Top: the chance that the ${METHODS.find((m) => m.key === method)!.label} interval from ${n} cases contains the true rate, for every rate. Bottom: how likely each count is at p = ${p.toFixed(3)}; amber counts give intervals that miss it, and the grey ones add up to the coverage.`,
  ];
  if (floor > 0) notes.push(`The curve falls below 0.5 at ${floor} of the rates, drawn along the floor in amber.`);
  if (edge >= 0.001) notes.push(`At this rate the count is 0 or ${n} with chance ${fmt4(edge)}, and the plug-in interval is then a single point.`);

  // ---- controls -----------------------------------------------------------------------------------
  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: "0 0 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px" };
  const presets: [string, number][] = [["the model’s accuracy, 0.843", 843], ["confidently wrong, 0.003", 3], ["one half", 500]];

  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>interval</span>
        <div role="group" aria-label="interval" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {METHODS.map((m) => (
            <button key={m.key} onClick={() => setMethod(m.key)} style={chip(method === m.key)} aria-pressed={method === m.key}>{m.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>cases</span>
        <div role="group" aria-label="cases" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => setN(nn)} style={chip(n === nn)} aria-pressed={n === nn}>{nn}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <label style={{ fontSize: 12.5, color: "var(--muted)", display: "flex", alignItems: "center", gap: 8, flex: "1 1 16em" }}>
          true rate p
          <input type="range" min={1} max={999} step={1} value={pi} onChange={(e) => setPi(Number(e.target.value))}
            aria-label="true rate p" style={{ flex: 1, accentColor: AMBER }} />
          <span style={{ ...mono, color: "var(--ink)" }}>{p.toFixed(3)}</span>
        </label>
      </div>
      <div style={{ ...row, marginBottom: 8 }}>
        <div role="group" aria-label="jump to a rate" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {presets.map(([label, v]) => (
            <button key={v} onClick={() => setPi(v)} style={chip(pi === v)} aria-pressed={pi === v}>{label}</button>
          ))}
        </div>
      </div>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          coverage of the 95% interval from {n} cases, at every true rate
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H1}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`coverage curve; ${tiles.map((t) => `${t.k} ${t.v}`).join("; ")}`}>
          {YT.map((t) => (
            <g key={t}>
              <line x1={L} x2={PW - R} y1={py(t)} y2={py(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={L - 6} y={py(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t.toFixed(1)}</text>
            </g>
          ))}
          <line x1={L} x2={PW - R} y1={py(0.95)} y2={py(0.95)} stroke="var(--ink)" strokeWidth={1} strokeDasharray="4 3" opacity={0.6} />
          <text x={L - 6} y={py(0.95) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--ink)" style={mono}>0.95</text>
          {XT.map((t) => (
            <text key={t} x={px(t)} y={B1 + 16} fontSize={10.5} textAnchor={t === 0 ? "start" : t === 1 ? "end" : "middle"} fill="var(--faint)" style={mono}>
              {t === 0 ? "0" : t === 1 ? "1" : String(t)}
            </text>
          ))}
          <line x1={px(p)} x2={px(p)} y1={T1} y2={B1} stroke={AMBER} strokeWidth={1} strokeDasharray="2 3" />
          <path d={path} fill="none" stroke="var(--ink)" strokeWidth={1.1} strokeLinejoin="round" />
          {floorSegs}
          <circle cx={px(p)} cy={py(here)} r={3.5} fill={AMBER} />
        </svg>
      </figure>

      <figure style={panel}>
        <figcaption style={{ fontSize: 12, color: "var(--ink)", marginBottom: 2 }}>
          the chance of each count k out of {n} when p = {p.toFixed(3)}
        </figcaption>
        <svg viewBox={`0 0 ${PW} ${H2}`} role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={`binomial chances of each count; covering counts add to ${fmt4(here)}`}>
          <line x1={L} x2={PW - R} y1={B2} y2={B2} stroke="var(--border-strong)" strokeWidth={1} />
          {bars}
          <text x={r1(L + bw / 2)} y={B2 + 15} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>{`k = ${k0}`}</text>
          <text x={r1(PW - R - bw / 2)} y={B2 + 15} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{`k = ${k1}`}</text>
        </svg>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: "4px 4px 0", lineHeight: 1.45 }}>{notes.join(" ")}</p>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 9em), 1fr))", gap: 8 }}>
        {tiles.map((t) => (
          <div key={t.k} style={tile}>
            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.k}</div>
            <div style={{ ...mono, fontSize: 17, color: "var(--ink)" }}>{t.v}</div>
            <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
