"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackOf } from "@/lib/families";

// The drawing in every lesson's band: 84 scattered points that settle onto the shape of the track's
// subject. It is the site's name made visible, and it is why the band earns its space.
//
// It runs once and stops. Moving between tracks carries the points over, so a line of regression
// points becomes a tree; moving inside a track only ripples them. Decorative (aria-hidden): nothing
// on the page depends on it, and with reduced motion the settled shape is simply drawn.

const N = 84;

/** Same picture on every visit: only the opening scatter is random. */
const seeded = (() => {
  let s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
})();
type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; r: number; a: number; b: number };
const JITTER = Array.from({ length: N }, () => ({ r: 0.4 + seeded() * 0.6, a: seeded() - 0.5, b: seeded() - 0.5 }));

const bell = (z: number) => Math.exp((-z * z) / 2);
const ring = (cx: number, cy: number, r: number, turn: number): [number, number] => [cx + Math.cos(turn * 2 * Math.PI) * r * 0.62, cy + Math.sin(turn * 2 * Math.PI) * r];
/** a layered network: sizes per layer, points dealt out node by node */
const net = (sizes: number[]) => {
  const nodes = sizes.flatMap((n, c) => Array.from({ length: n }, (_, j) => [0.08 + (c * 0.84) / (sizes.length - 1), 0.5 + (j - (n - 1) / 2) * Math.min(0.17, 0.92 / Math.max(...sizes))] as [number, number]));
  return (_: number, i: number) => nodes[i % nodes.length];
};
const grid = (cols: number, rows: number, i: number): [number, number, number, number] => {
  const c = i % cols, r = Math.floor(i / cols) % rows;
  return [0.06 + (c * 0.88) / (cols - 1), 0.1 + (r * 0.8) / (rows - 1), c, r];
};

/** t runs 0 to 1 over the points; a and b are fixed jitters in ±0.5. Returns a place in the unit
 *  square, y up. An optional third number scales the dot. */
type Shape = (t: number, i: number, a: number, b: number) => [number, number] | [number, number, number];
const SHAPES: Record<string, Shape> = {
  // a fitted trend with its noise
  "linear-regression": (t, _i, a) => [t, 0.16 + 0.66 * t + a * 0.18],
  // coefficient paths shrinking to zero as the penalty grows
  "regularized-regression": (t, i) => { const k = i % 6, u = Math.floor(i / 6) / 13, s = [0.42, 0.27, 0.13, -0.12, -0.25, -0.38][k]; return [u, 0.5 + s * Math.max(0, 1 - u * (0.9 + (k % 3) * 0.35))]; },
  "polynomial-regression": (t, _i, a) => { const u = t * 2 - 1; return [t, 0.5 + 1.35 * (u * u * u - 0.72 * u) + a * 0.06]; },
  // a smooth curve built from kernel bumps
  "kernel-ridge-regression": (t, i) => (i % 3 ? [t, 0.24 + 0.4 * bell((t - 0.28) / 0.12) + 0.56 * bell((t - 0.7) / 0.14)] : [t, 0.1 + 0.18 * bell((((t * 4) % 1) - 0.5) / 0.16)]),
  // a tube: most points inside, a few outside doing all the work
  "support-vector-regression": (t, i, a) => { const m = 0.24 + 0.5 * t; return i % 3 === 0 ? [t, m + 0.17] : i % 3 === 1 ? [t, m - 0.17] : [t, m + (i % 15 === 2 ? 0.3 : a * 0.24)]; },
  "logistic-regression": (t, _i, a) => [t, 0.12 + 0.76 / (1 + Math.exp(-13 * (t - 0.5))) + a * 0.03],
  // one query point, its nearest neighbours drawn in close
  "k-nearest-neighbors": (t, i, a) => (i === 0 ? [0.5, 0.5, 2] : i < 8 ? [...ring(0.5, 0.5, 0.2, i / 7)] as [number, number] : ring(0.5, 0.5, 0.36 + Math.abs(a) * 0.24, i * 0.618)),
  // two likelihoods, overlapping
  "naive-bayes": (t, i) => { const u = Math.floor(i / 2) / 41; return [u, 0.12 + 0.72 * bell((u - (i % 2 ? 0.66 : 0.34)) / 0.13)]; },
  // two classes and the widest gap between them
  "support-vector-machines": (t, i, a, b) => { if (i % 4 === 0) { const u = (i / 4) / 20; return [0.18 + 0.64 * u, 0.94 - 0.88 * u, 0.55]; } const s = i % 2 ? 1 : -1, u = b + 0.5; const d = 0.13 + Math.abs(a) * 0.42; return [0.2 + 0.6 * u + s * d * 0.62, 0.9 - 0.8 * u + s * d * 0.5]; },
  "decision-trees": (t, i, a, b) => { const d = i < 4 ? 0 : i < 14 ? 1 : i < 36 ? 2 : 3, k = 2 ** d; return [((i % k) + 0.5) / k + a * 0.03, 0.88 - d * 0.25 + b * 0.05]; },
  // several small trees
  "random-forests": (t, i, a) => { const tree = i % 3, j = Math.floor(i / 3), d = j < 3 ? 0 : j < 10 ? 1 : 2, k = 2 ** d; return [0.17 + tree * 0.33 + (((j % k) + 0.5) / k - 0.5) * 0.27 + a * 0.012, 0.84 - d * 0.26 - (tree === 1 ? 0.12 : 0)]; },
  // each step smaller than the last, closing on the target
  boosting: (t, i) => { const s = Math.floor(t * 7.99), u = t * 8 - s; const lv = (n: number) => 0.88 * (1 - 0.62 ** n); return i % 5 === 0 ? [t, 0.92, 0.5] : [(s + Math.min(1, u * 1.4)) / 8, 0.06 + (u < 0.7 ? lv(s + 1) : lv(s + 1) + (lv(s + 2) - lv(s + 1)) * ((u - 0.7) / 0.3))]; },
  "k-means": (_t, i, a, b) => { const c = [[0.18, 0.7], [0.52, 0.27], [0.84, 0.72]][i % 3], r = Math.sqrt(Math.abs(b) * 2) * 0.19; return i < 3 ? [c[0], c[1], 1.7] : [c[0] + Math.cos(a * 6.283) * r * 0.75, c[1] + Math.sin(a * 6.283) * r]; },
  // a tilted cloud and its first axis
  pca: (t, i, a, b) => { const u = a + b, v = (a - b) * 0.3; return i % 5 === 0 ? [0.1 + 0.8 * t, 0.16 + 0.68 * t, 0.5] : [0.5 + u * 0.72 - v * 0.4, 0.5 + u * 0.6 + v]; },
  "perceptron-to-mlp": net([3, 5, 5, 2]),
  // the error flowing back through a chain, fading as it goes
  backpropagation: (t, i) => { const c = i % 6, j = Math.floor(i / 6) % 5; return [0.92 - c * 0.168, 0.5 + (j - 2) * 0.17, 1.35 - c * 0.17]; },
  "activation-functions": (t) => (t < 0.48 ? [t, 0.2] : [t, 0.2 + (t - 0.48) * 1.3]),
  "architecture-design": net([8, 6, 4, 3, 2, 1]),
  "initialisation-and-normalisation": (t, _i, a) => { const u = t * 6 - 3; return [t, 0.12 + 0.76 * bell(u) * (0.35 + Math.abs(a) * 1.3)]; },
  // a layer with units dropped out
  "nn-regularisation": (_t, i) => { const [x, y, c, r] = grid(12, 7, i); return [x, y, (c * 5 + r * 3) % 4 === 0 ? 0.25 : 1]; },
  // a gridworld and the goal in its corner
  "markov-decision-processes": (_t, i) => { const [x, y, c, r] = grid(12, 7, i); return [x, y, c === 11 && r === 6 ? 2.1 : 0.8]; },
  // the same world with its values filled in: bigger is closer to the goal
  planning: (_t, i) => { const [x, y, c, r] = grid(12, 7, i); return [x, y, 0.3 + 1.35 * 0.86 ** (11 - c + (6 - r))]; },
  // a noisy return, climbing
  learning: (t, _i, a) => [t, 0.1 + 0.74 * (1 - Math.exp(-3.4 * t)) + a * 0.3 * (1 - t * 0.7)],
  // two tilings, offset
  "function-approximation": (_t, i) => { const k = i % 2, j = Math.floor(i / 2), c = j % 7, r = Math.floor(j / 7); return [0.06 + c * 0.135 + k * 0.062, 0.08 + r * 0.155 + k * 0.07, k ? 0.55 : 1]; },
  // waves, and a mark to windward
  "building-environments": (t, i) => { const row = i % 3, u = Math.floor(i / 3) / 27; return i === 0 ? [0.86, 0.9, 2.1] : [u, 0.16 + row * 0.2 + Math.sin(u * 13 + row * 1.7) * 0.055]; },
  // a ROC curve over its coin-flip diagonal
  evaluation: (t, i) => (i % 5 === 0 ? [t, 0.08 + 0.84 * t, 0.5] : [t, 0.08 + 0.84 * t ** 0.24]),
  // a list, sorted: each column one taller than the last
  "programming-and-algorithms": (() => { const cells = Array.from({ length: 12 }, (_, c) => Array.from({ length: c + 1 }, (_, r) => [0.05 + c * 0.081, 0.08 + r * 0.075] as [number, number])).flat(); return (_: number, i: number) => cells[i % cells.length]; })(),
  // two tables, and the rows of one pointing at the rows of the other
  databases: (_t, i) => { if (i < 54) { const s = i % 2, j = i >> 1, c = j % 3, r = Math.floor(j / 3); return [0.05 + c * 0.1 + s * 0.67, 0.08 + r * 0.105, r === 8 ? 1.3 : 0.75]; } const k = (i - 54) % 3, u = Math.floor((i - 54) / 3) / 9; return [0.3 + u * 0.37, [0.71, 0.5, 0.185][k] + u * [-0.105, 0.21, 0.21][k], 0.4]; },
  // rows of a table, with some cells missing
  "data-workflow": (_t, i) => { const [x, y, c, r] = grid(12, 7, i); return [x, y, r === 6 ? 1.25 : (c * 7 + r * 11) % 9 === 0 ? 0 : 0.7]; },
  // too simple, too complex, and the floor between
  "model-selection": (t, i) => (i % 3 === 0 ? [t, 0.86 - 0.76 * (1 - Math.exp(-3.2 * t)), 0.55] : [t, 0.24 + 2.3 * (t - 0.42) ** 2 * (t < 0.42 ? 1.5 : 0.9)]),
  // the gap between seen and unseen, closing with data
  "learning-theory": (t, _i, a) => [t, 0.5 + (a > 0 ? 1 : -1) * (0.045 + 0.4 * Math.exp(-3.2 * t))],
  // a lattice, sheared by a matrix
  "math-foundations": (_t, i) => { const c = i % 12, r = Math.floor(i / 12); return [0.05 + c * 0.06 + r * 0.04, 0.08 + r * 0.115 + c * 0.013]; },
  // a sampling distribution, dot on dot, and its tails
  "statistical-inference": (() => { const H = [1, 2, 4, 7, 10, 12, 12, 10, 8, 6, 5, 3, 2, 2]; const cells = H.flatMap((n, c) => Array.from({ length: n }, (_, r) => [0.05 + c * 0.069, 0.08 + r * 0.073] as [number, number])); return (_: number, i: number) => cells[i % cells.length]; })(),
  // a path that starts anywhere and winds in to the point
  "start-here": (t) => ring(0.5, 0.5, 0.46 * (1 - t) + 0.02, t * 2.6),
  // a row of rooftops
  "california-housing-capstone": (t, i) => { const h = Math.min(6, Math.floor(t * 7)), u = t * 7 - h, top = 0.34 + [0.12, 0.3, 0.05, 0.22, 0.38, 0.1, 0.26][h]; return i % 4 === 0 ? [t, 0.12, 0.6] : [(h + u) / 7, top + 0.16 * (1 - Math.abs(u * 2 - 1))]; },
  // two orbits round one sun
  "asteroid-hazard-capstone": (t, i) => { if (i < 4) return [0.5, 0.5, 2.4]; const o = i % 2, w = t * 6.283, x = Math.cos(w) * (o ? 0.46 : 0.28), y = Math.sin(w) * (o ? 0.2 : 0.26); return [0.5 + x * 0.92 - y * 0.35, 0.5 + x * 0.34 + y, i % 14 === 3 ? 1.9 : 0.6]; },
  // racks, aisles and one clear route
  "warehouse-robot-capstone": (_t, i) => { const [x, y, c, r] = grid(12, 7, i); const route = r === 0 || c === 11; return [x, y, route ? 1.35 : c % 3 === 2 || r === 3 ? 0 : 0.7]; },
  // lines of a message
  "message-routing-capstone": (() => { const L = [9, 14, 13, 15, 0, 14, 12, 7]; const cells = L.flatMap((n, r) => Array.from({ length: n }, (_, c) => [0.04 + c * 0.065, 0.92 - r * 0.118] as [number, number])); return (_: number, i: number) => cells[i % cells.length]; })(),
  // a gear
  "lies-of-p-capstone": (t, i) => (i % 3 === 0 ? ring(0.5, 0.5, 0.2, t) : ring(0.5, 0.5, Math.floor(t * 24) % 2 ? 0.46 : 0.37, t)),
};

/** where the points were left, so the next page can pick them up */
let left: { slug: string; at: { x: number; y: number }[] } | null = null;

export function BandShape() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { slug } = trackOf(usePathname());

  useEffect(() => {
    const cv = ref.current, cx = cv?.getContext("2d");
    const shape = SHAPES[slug];
    if (!cv || !cx || !shape) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const same = left?.slug === slug;
    const pts: P[] = JITTER.map((j, i) => {
      const [tx, ty, size = 1] = shape(i / (N - 1), i, j.a, j.b);
      const from = left ? left.at[i] : { x: Math.random(), y: Math.random() };
      const kick = same ? 0.035 : 0.05;
      return { x: from.x, y: from.y, vx: (Math.random() - 0.5) * kick, vy: (Math.random() - 0.5) * kick, tx, ty, r: j.r * size, a: j.a, b: j.b };
    });
    let W = 0, H = 0, frame = 0, last = 0, mouse: [number, number] | null = null;

    const paint = () => {
      const dot = getComputedStyle(cv).getPropertyValue("--band-dot") || "#fff";
      const unit = Math.max(3.2, Math.min(6.4, H / 46));
      const pad = unit * 1.6;
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = dot;
      for (const p of pts) {
        if (p.r <= 0) continue;
        cx.beginPath();
        cx.arc(pad + p.x * (W - 2 * pad), pad + (1 - p.y) * (H - 2 * pad), Math.max(0.8, p.r * unit), 0, 2 * Math.PI);
        cx.fill();
      }
    };
    /** one sixtieth of a second, whatever the screen's refresh rate */
    const tick = () => {
      let e = 0;
      for (const p of pts) {
        p.vx += (p.tx - p.x) * 0.022;
        p.vy += (p.ty - p.y) * 0.022;
        if (mouse) {
          const dx = p.x * W - mouse[0], dy = (1 - p.y) * H - mouse[1], d = Math.hypot(dx, dy);
          if (d > 1 && d < 80) { const f = (1 - d / 80) * 0.9; p.vx += ((dx / d) * f) / W; p.vy -= ((dy / d) * f) / H; }
        }
        p.vx *= 0.86; p.vy *= 0.86; p.x += p.vx; p.y += p.vy;
        e += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y);
      }
      return e;
    };
    const step = (now: number) => {
      const n = Math.min(90, last ? Math.round((now - last) / 16.7) : 1);
      let e = 1;
      if (n > 0) last = now;
      for (let k = 0; k < n; k++) e = tick();
      paint();
      frame = e > 0.01 || mouse ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (still) return paint(); if (!frame) { last = 0; frame = requestAnimationFrame(step); } };

    if (still) for (const p of pts) { p.x = p.tx; p.y = p.ty; }
    const size = () => {
      const d = window.devicePixelRatio || 1;
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      cx.setTransform(d, 0, 0, d, 0, 0);
      paint(); wake();
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const themed = new MutationObserver(paint);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const band = cv.closest<HTMLElement>(".lesson-band");
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = cv.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; wake(); };
    const leave = () => { mouse = null; };
    band?.addEventListener("pointermove", move);
    band?.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect(); themed.disconnect();
      band?.removeEventListener("pointermove", move);
      band?.removeEventListener("pointerleave", leave);
      left = { slug, at: pts.map(({ x, y }) => ({ x, y })) };
    };
  }, [slug]);

  return <canvas ref={ref} className="band-shape" aria-hidden="true" />;
}
