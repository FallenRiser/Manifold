"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackOf } from "@/lib/families";

// The drawing in every lesson's band: 84 scattered dots that settle into a shape. It is the site's
// name made visible, and it is why the band earns its space. A track's first page shows the subject of
// the track (lib/trackDots.ts), and every page inside it the subject of that page (lib/dots.ts, dealt
// out by lib/bandPlan.ts).
//
// It runs once and stops. Moving between pages carries the dots over, so a line of regression points
// becomes a valley, and then a tree. Pointing at them pushes them aside. Decorative (aria-hidden):
// nothing on the page depends on it, and with reduced motion the settled shape is simply drawn. The
// shapes are loaded after the page, so they cost the reader nothing up front.

type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; r: number; bright: boolean };

/** where the dots were left, so the next page can pick them up */
let left: { x: number; y: number }[] | null = null;

export function BandShape() {
  const ref = useRef<HTMLCanvasElement>(null);
  const path = usePathname();

  useEffect(() => {
    const cv = ref.current, cx = cv?.getContext("2d");
    if (!cv || !cx) return;
    let stop = () => {}, gone = false;

    Promise.all([import("@/lib/dots"), import("@/lib/trackDots"), import("@/lib/bandPlan")]).then(([{ N, arrange, randOf }, { TRACK_SHAPES }, { topicOf }]) => {
      const { slug } = trackOf(path), topic = topicOf(path), whole = TRACK_SHAPES[slug];
      if (gone || !(topic || whole)) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // every dot keeps its own slight size, the same on every visit
      const own = randOf("dots"), jitter = Array.from({ length: N }, () => ({ r: 0.4 + own() * 0.6, a: own() - 0.5, b: own() - 0.5 }));
      const places = (w: number): readonly (readonly [number, number, number?, number?])[] => (topic ? arrange(topic, path, w) : jitter.map((j, i) => whole(i / (N - 1), i, j.a, j.b)));
      const pts: P[] = jitter.map((_, i) => ({ x: left ? left[i].x : Math.random(), y: left ? left[i].y : Math.random(), vx: (Math.random() - 0.5) * 0.05, vy: (Math.random() - 0.5) * 0.05, tx: 0, ty: 0, r: 1, bright: false }));
      let W = 0, H = 0, frame = 0, last = 0, mouse: [number, number] | null = null, ink = "#fff", bright = "#fff";

      const unit = () => Math.max(3.2, Math.min(6.4, H / 46));
      const paint = () => {
        if (!W) return; // not measured yet
        const u = unit(), pad = u * 1.6;
        cx.clearRect(0, 0, W, H); // in the canvas's own units: clearing cv.width leaves smears when the browser is zoomed out
        for (const top of [false, true]) for (const p of pts) { // the dots that carry the point go on top
          if (p.r <= 0 || p.bright !== top) continue;
          cx.fillStyle = top ? bright : ink;
          cx.beginPath();
          cx.arc(pad + p.x * (W - 2 * pad), pad + (1 - p.y) * (H - 2 * pad), Math.max(0.8, p.r * u), 0, 2 * Math.PI);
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

      const inks = () => {
        const s = getComputedStyle(cv);
        ink = s.getPropertyValue("--band-dot").trim() || "#fff";
        bright = s.getPropertyValue("--band-2").trim() || ink;
        paint();
      };
      const size = () => {
        const d = window.devicePixelRatio || 1;
        W = cv.clientWidth; H = cv.clientHeight;
        if (!W || !H) return;
        cv.width = Math.round(W * d); cv.height = Math.round(H * d);
        cx.setTransform(d, 0, 0, d, 0, 0);
        const pad = unit() * 3.2;
        places((W - pad) / (H - pad)).forEach(([x, y, s = 1, b = 0], i) => {
          // a page's shape is finer than a track's, so its dots differ less in size
          Object.assign(pts[i], { tx: x, ty: y, r: topic ? (0.42 + jitter[i].r * 0.4) * s : jitter[i].r * s, bright: b === 1 });
          if (still) { pts[i].x = x; pts[i].y = y; }
        });
        paint(); wake();
      };
      const ro = new ResizeObserver(size);
      const themed = new MutationObserver(inks);
      const band = cv.closest<HTMLElement>(".lesson-band");
      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = cv.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; wake(); };
      const leave = () => { mouse = null; };
      inks();
      ro.observe(cv);
      themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      band?.addEventListener("pointermove", move);
      band?.addEventListener("pointerleave", leave);
      stop = () => {
        cancelAnimationFrame(frame);
        ro.disconnect(); themed.disconnect();
        band?.removeEventListener("pointermove", move);
        band?.removeEventListener("pointerleave", leave);
        left = pts.map(({ x, y }) => ({ x, y }));
      };
    });
    return () => { gone = true; stop(); };
  }, [path]);

  return <canvas ref={ref} className="band-shape" aria-hidden="true" />;
}
