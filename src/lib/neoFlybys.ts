import { useEffect, useState } from "react";
import { asset } from "./asset";

// The 22,660 test flybys of the asteroid capstone, for the two labs that score a rule while you drag.
// Six bytes each: H x 100 with the label in the top bit, speed in 4 km/h, distance in 1200 km. The file is
// written by the capstone's data script, and only fetched when such a lab is on the page.

export type Flybys = { n: number; hazards: number; H: Float32Array; speed: Float32Array; miss: Float32Array; y: Uint8Array };
let once: Promise<Flybys> | null = null;

function read(buf: ArrayBuffer): Flybys {
  const v = new DataView(buf), n = buf.byteLength / 6, f: Flybys = { n, hazards: 0, H: new Float32Array(n), speed: new Float32Array(n), miss: new Float32Array(n), y: new Uint8Array(n) };
  for (let i = 0; i < n; i++) {
    const h = v.getUint16(i * 6, true);
    f.y[i] = h >> 15; f.hazards += h >> 15; f.H[i] = (h & 32767) / 100; f.speed[i] = v.getUint16(i * 6 + 2, true) * 4; f.miss[i] = (v.getUint16(i * 6 + 4, true) * 1200) / 1e6;
  }
  return f;
}

/** the flybys, or null while they load ("failed" if they can't) */
export function useFlybys(): Flybys | null | "failed" {
  const [f, setF] = useState<Flybys | null | "failed">(null);
  useEffect(() => {
    let on = true;
    once ??= fetch(asset("/capstone/neo_test.bin")).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then(read);
    once.then((d) => on && setF(d), () => { once = null; if (on) setF("failed"); });
    return () => { on = false; };
  }, []);
  return f;
}

/** Average precision, the area under the precision-recall curve. Scores are sorted into fine bins, equal ones together. */
export function averagePrecision(score: Float32Array, y: Uint8Array, hazards: number) {
  let lo = Infinity, hi = -Infinity;
  for (const s of score) { if (s < lo) lo = s; if (s > hi) hi = s; }
  const B = 16384, pos = new Uint32Array(B), all = new Uint32Array(B), k = (B - 1) / (hi - lo || 1);
  for (let i = 0; i < score.length; i++) { const b = Math.round((score[i] - lo) * k); all[b]++; pos[b] += y[i]; }
  let tp = 0, seen = 0, ap = 0;
  for (let b = B - 1; b >= 0; b--) if (all[b]) { tp += pos[b]; seen += all[b]; ap += (pos[b] / hazards) * (tp / seen); }
  return ap;
}
