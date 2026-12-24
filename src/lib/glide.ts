// Charts that move to their new values instead of jumping there, for every lab at once.
//
// The labs are plain React: a slider changes, React writes new x1 / cy / d attributes, and the
// picture teleports. This watches those attribute writes and, before the browser paints, puts the
// old value back and glides to the new one. The lab's own state, readouts and arithmetic are
// untouched, and the attribute always ends on exactly what React wrote.
//
// It stays out of the way when it should:
//   - a value rewritten within 90 ms is already moving (a drag, a playing animation), so it snaps
//   - a batch too big to animate well (a heat map, a 3D surface) snaps
//   - a path whose commands change shape snaps, since there is nothing sensible in between
//   - readers who ask for less motion never get it; an element can opt out with data-still

const ATTRS = ["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "width", "height", "points", "d"];
const MS = 300;
const BUSY_MS = 90;
const MAX_ELEMENTS = 420;
const MAX_NUMBERS = 6000;

const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
type Tween = { el: Element; attr: string; from: number[]; to: number[]; words: string[]; end: string; start: number; shown: string };

const ease = (t: number) => 1 - (1 - t) ** 3;

export function glideCharts(root: HTMLElement): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const tweens = new Map<Element, Map<string, Tween>>();
  const touched = new WeakMap<Element, Map<string, number>>();
  let frame = 0;

  const drop = (el: Element, attr: string) => { const m = tweens.get(el); m?.delete(attr); if (m && !m.size) tweens.delete(el); };
  const step = (now: number) => {
    for (const [el, m] of tweens) for (const [attr, w] of m) {
      const k = Math.min(1, Math.max(0, (now - w.start) / MS));
      if (!el.isConnected) { drop(el, attr); continue; }
      const e = ease(k);
      w.shown = k === 1 ? w.end : w.words.reduce((s, word, i) => s + word + (i < w.to.length ? (w.from[i] + (w.to[i] - w.from[i]) * e).toFixed(2) : ""), "");
      el.setAttribute(attr, w.shown);
      if (k === 1) drop(el, attr);
    }
    seen.takeRecords(); // our own writes are not news
    frame = tweens.size ? requestAnimationFrame(step) : 0;
  };

  const seen = new MutationObserver((records) => {
    const now = performance.now();
    const fresh: Tween[] = [];
    const done = new Map<Element, Set<string>>();
    let numbers = 0;
    const els = new Set<Element>();
    for (const rec of records) {
      const el = rec.target as Element, attr = rec.attributeName!;
      let d = done.get(el); if (!d) done.set(el, (d = new Set()));
      if (d.has(attr)) continue; // the first record holds the value that was on screen
      d.add(attr);
      const old = rec.oldValue, end = el.getAttribute(attr);
      drop(el, attr); // React has spoken: whatever was gliding is out of date, even if this puts the first value back
      if (old === null || end === null || old === end) continue;
      let t = touched.get(el); if (!t) touched.set(el, (t = new Map()));
      const busy = now - (t.get(attr) ?? -1e9) < BUSY_MS;
      t.set(attr, now);
      if (busy || !(el instanceof SVGElement) || el.closest("[data-still]")) continue;
      if (attr === "d" && /a/i.test(end)) continue; // arc flags cannot be half true
      const from = old.match(NUM)?.map(Number) ?? [], to = end.match(NUM)?.map(Number) ?? [];
      if (!to.length || from.length !== to.length) continue;
      const words = end.split(NUM);
      if (old.split(NUM).join("|").replace(/[\s,]/g, "") !== words.join("|").replace(/[\s,]/g, "")) continue;
      numbers += to.length; els.add(el);
      fresh.push({ el, attr, from, to, words, end, start: now, shown: old });
    }
    if (!fresh.length || els.size > MAX_ELEMENTS || numbers > MAX_NUMBERS) return;
    for (const w of fresh) {
      let m = tweens.get(w.el); if (!m) tweens.set(w.el, (m = new Map()));
      m.set(w.attr, w);
      w.el.setAttribute(w.attr, w.shown);
    }
    seen.takeRecords();
    if (!frame) frame = requestAnimationFrame(step);
  });
  seen.observe(root, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ATTRS });

  return () => {
    seen.disconnect();
    cancelAnimationFrame(frame);
    for (const m of tweens.values()) for (const w of m.values()) w.el.setAttribute(w.attr, w.end);
  };
}
