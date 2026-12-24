"use client";

import { useState } from "react";
import { BTreeDraw, parseBTree, type BNode } from "@/components/btreeDraw";
import type { Tone } from "@/components/drawings";

// A B+ tree the reader feeds and starves. Every tap runs the real insert or delete, and records the tree after each
// step with what was done and why, so the steps can be walked through. m: most keys in a leaf, p: most children.

const KEYS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
const SIZES = [
  { name: "3 keys a leaf, 4 children a node", m: 3, p: 4, start: "25 40 55(5 10 20|25 35|40 45|55 60)" },
  { name: "2 keys a leaf, 3 children a node", m: 2, p: 3, start: "25 45(5 20|25 35|45 60)" },
];
export type Step = { t: BNode; say: string; tone: Record<string, Tone> };

const half = (n: number) => Math.ceil(n / 2);
const copy = (t: BNode): BNode => ({ k: [...t.k], ...(t.c && { c: t.c.map(copy) }) });
const at = (t: BNode, path: number[]) => path.reduce((n, i) => n.c![i], t);
const size = (n: BNode) => (n.c ?? n.k).length;
const keys = (n: number) => `${n} key${n === 1 ? "" : "s"}`;
const count = (n: BNode) => (n.c ? `${n.c.length} child${n.c.length === 1 ? "" : "ren"}` : keys(n.k.length));
const leaves = (t: BNode): BNode[] => (t.c ? t.c.flatMap(leaves) : [t]);
const inner = (t: BNode): number[] => (t.c ? [...t.k, ...t.c.flatMap(inner)] : []);
const levels = (t: BNode): number => (t.c ? 1 + levels(t.c[0]) : 1);

/** Puts x in, or takes it out if it's there. One entry for each thing that happens. */
export function change(start: BNode, x: number, m: number, p: number): Step[] {
  let t = copy(start);
  const out: Step[] = [], path: number[] = [];
  const add = (say: string, tone: Record<string, Tone> = {}) => out.push({ t: copy(t), say, tone });
  for (let n = t; n.c; ) { const i = n.k.filter((s) => s <= x).length; path.push(i); n = n.c[i]; }
  const leaf = at(t, path), there = leaf.k.includes(x), name = (q: number[]) => q.join("");
  const way: Record<string, Tone> = {};
  path.forEach((_, i) => { way[name(path.slice(0, i))] = "soft"; });
  add(`Down from the root: ${path.length + 1} node${path.length ? "s" : ""} read. ${there ? `${x} is in this leaf.` : `${x} belongs in this leaf.`}`, { ...way, [name(path)]: "on" });

  if (!there) {
    leaf.k = [...leaf.k, x].sort((a, b) => a - b);
    if (size(leaf) <= m) add(`There's room, so ${x} goes in. No other node changes.`, { [name(path)]: "on" });
    for (;;) {
      const n = at(t, path), most = n.c ? p : m;
      if (size(n) <= most) return out;
      add(`${n.c ? "The node above" : "The leaf"} now has ${count(n)}, and ${most} is the limit.`, { [name(path)]: "warm" });
      const h = half(size(n)), up = n.k[n.c ? h - 1 : h];
      const right: BNode = n.c ? { k: n.k.slice(h), c: n.c.slice(h) } : { k: n.k.slice(h) };
      const say = n.c ? `Split. ${up} moves up and stays in neither half, because it was only a signpost.` : `Split. The new leaf starts with ${up}, so ${up} is copied up. It also stays in the leaf, with its record.`;
      n.k = n.k.slice(0, n.c ? h - 1 : h);
      if (n.c) n.c = n.c.slice(0, h);
      if (!path.length) { t = { k: [up], c: [n, right] }; add(`${say} There was no node above, so ${up} becomes a new root, and every leaf is one level deeper.`, { "": "on" }); return out; }
      const i = path.pop()!, above = at(t, path);
      above.k.splice(i, 0, up); above.c!.splice(i + 1, 0, right);
      add(say, { [name([...path, i])]: "soft", [name([...path, i + 1])]: "soft" });
    }
  }

  leaf.k = leaf.k.filter((k) => k !== x);
  const low = half(m), sign = inner(t).includes(x) ? ` The signpost ${x} may stay: it still sends every search the right way.` : "";
  if (!path.length || size(leaf) >= low) add(`${x} is out. ${path.length ? `The leaf still has ${count(leaf)}, and ${low} is enough.${sign}` : "The only leaf may be as empty as it likes."}`, { [name(path)]: "on" });
  while (path.length) {
    const n = at(t, path), least = n.c ? half(p) : low;
    if (size(n) >= least) return out;
    add(`${n.c ? "The node above" : `${x} is out, and the leaf`} has ${size(n) ? `only ${count(n)}` : "nothing"} left. It needs ${least}.`, { [name(path)]: "warm" });
    const i = path.pop()!, up = at(t, path), kids = up.c!, spare = (j: number) => !!kids[j] && size(kids[j]) > least;
    const j = spare(i - 1) ? i - 1 : spare(i + 1) ? i + 1 : -1, a = j < 0 ? Math.max(0, i - 1) : Math.min(i, j), was = up.k[a], L = kids[a], R = kids[a + 1];
    const all = L.c ? [...L.k, was, ...R.k] : [...L.k, ...R.k], c = L.c && [...L.c, ...R.c!];
    if (j >= 0) {
      const h = size(L) + (j > i ? 1 : -1), now = all[L.c ? h - 1 : h];
      kids[a] = c ? { k: all.slice(0, h - 1), c: c.slice(0, h) } : { k: all.slice(0, h) };
      kids[a + 1] = { k: all.slice(h), ...(c && { c: c.slice(h) }) };
      up.k[a] = now;
      add(`The ${j < i ? "left" : "right"} neighbour can spare one. ${c ? `A child changes sides: ${was} comes down from above, and ${now} takes its place.` : `${j < i ? now : all[h - 1]} moves over, and the signpost between the two changes from ${was} to ${now}.`}`, { [name([...path, a])]: "soft", [name([...path, a + 1])]: "soft" });
      return out;
    }
    kids.splice(a, 2, c ? { k: all, c } : { k: all });
    up.k.splice(a, 1);
    add(`No neighbour can spare one, so two ${c ? "nodes" : "leaves"} become one. The signpost ${was} between them ${c ? "comes down into it" : "goes"}.`, { [name([...path, a])]: "on" });
  }
  if (t.c && t.c.length === 1) { t = t.c[0]; add("The root has only one child left, so it goes. Every leaf is one level higher.", { "": "on" }); }
  return out;
}

const opening = (s: number): Step[] => [{ t: parseBTree(SIZES[s].start), say: "Tap a number to put it in. Tap one that's in the tree to take it out.", tone: {} }];

export function LeafSplitLab() {
  const [s, setSize] = useState(0);
  const [steps, setSteps] = useState<Step[]>(() => opening(0));
  const [i, setI] = useState(0);
  const { m, p } = SIZES[s], now = steps[i], last = steps[steps.length - 1], more = i < steps.length - 1;
  const inside = new Set(leaves(last.t).flatMap((n) => n.k)), total = leaves(now.t).reduce((n, l) => n + l.k.length, 0), L = levels(now.t), rows = leaves(now.t).length;
  const start = (k: number) => { setSize(k); setSteps(opening(k)); setI(0); };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {SIZES.map((z, k) => <button key={z.name} className={`pick${s === k ? " on" : ""}`} style={s === k ? undefined : { background: "var(--surface-2)" }} aria-pressed={s === k} onClick={() => start(k)}>{z.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
        {KEYS.map((k) => (
          <button key={k} className={`btn${inside.has(k) ? " btn-fam" : ""}`} style={{ padding: "6px 0", width: 42 }} aria-pressed={inside.has(k)} aria-label={`${inside.has(k) ? "Take out" : "Put in"} ${k}`} onClick={() => { setSteps(change(last.t, k, m, p)); setI(0); }}>{k}</button>
        ))}
      </div>
      <div style={{ minHeight: 188, display: "grid", alignItems: "center", margin: "14px 0 10px" }}>
        <BTreeDraw t={now.t} tone={(_, path) => now.tone[path]} label={`B+ tree with ${keys(total)}, ${rows} ${rows === 1 ? "leaf" : "leaves"} and ${L} level${L > 1 ? "s" : ""}`} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        <button className="btn btn-fam" disabled={!more} onClick={() => setI(i + 1)}>Next step</button>
        <button className="btn" disabled={!more} onClick={() => setI(steps.length - 1)}>To the end</button>
        <button className="btn" onClick={() => start(s)}>Start over</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, minHeight: 92, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13, fontVariantNumeric: "tabular-nums" }}>
        <div>{steps.length > 1 && <b>Step {i + 1} of {steps.length}. </b>}{now.say}</div>
        <div style={{ color: "var(--muted)" }}>{more ? "Not finished yet." : `${keys(total)} in ${rows} ${rows === 1 ? "leaf" : "leaves"}. Levels: ${L}. So every search reads ${L} node${L > 1 ? "s" : ""}.`}</div>
      </div>
      <div style={{ fontSize: 14, lineHeight: 1.55, color: "var(--muted)", marginTop: 9 }}>
        The rules here: a leaf holds {half(m)} to {m} keys, an inner node has {half(p)} to {p} children, all leaves are level. Only the root may be emptier. A key equal to a signpost is on its right.
      </div>
    </div>
  );
}
