"use client";

import { useState } from "react";

// The same 20 rows in three files: in order of arrival, sorted, and in 7 buckets by remainder. Each job is worked out
// block by block on the rows that are drawn. A block that has been read stays in memory until the job is done.

const FIT = 3, BUCKETS = 7, WIDE = 15;
const KEYS = [43, 86, 17, 57, 96, 31, 14, 68, 22, 83, 49, 73, 37, 92, 13, 64, 53, 26, 77, 41];
type Block = { id: string; label: string; rows: number[] };
type Move = { id: string; write?: boolean };
type Job = "find" | "range" | "insert";

export function build(keys: number[]): Block[][] {
  const cut = (rows: number[], id: string, label: (i: number) => string): Block[] =>
    Array.from({ length: Math.max(1, Math.ceil(rows.length / FIT)) }, (_, i) => ({ id: id + i, label: label(i), rows: rows.slice(i * FIT, (i + 1) * FIT) }));
  return [
    cut(keys, "a", (i) => `block ${i + 1}`),
    cut([...keys].sort((x, y) => x - y), "s", (i) => `block ${i + 1}`),
    Array.from({ length: BUCKETS }, (_, b) => cut(keys.filter((k) => k % BUCKETS === b), `h${b}.`, (i) => (i ? `more of ${b}` : `bucket ${b}`))).flat(),
  ];
}

/** what each file reads and writes, in order */
export function moves(job: Job, v: number): Move[][] {
  const [heap, sorted, hash] = build(KEYS), last = (b: Block) => b.rows[b.rows.length - 1];
  const read = (blocks: Block[]): Move[] => [...new Set(blocks.map((b) => b.id))].map((id) => ({ id }));
  const until = (blocks: Block[]) => { const i = blocks.findIndex((b) => b.rows.includes(v)); return read(i < 0 ? blocks : blocks.slice(0, i + 1)); };
  // halve the sorted blocks. Afterwards lo is the first block whose last row is at least v.
  const path: Block[] = [];
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, b = sorted[mid];
    path.push(b);
    if (v > last(b)) lo = mid + 1;
    else if (v < b.rows[0]) hi = mid - 1;
    else { lo = mid; break; }
  }
  const chain = hash.filter((b) => b.id.startsWith(`h${v % BUCKETS}.`));
  if (job === "find") return [until(heap), read(path), until(chain)];
  if (job === "range") {
    const end = sorted.findIndex((b) => last(b) >= v + WIDE);
    return [read(heap), read([...path, ...sorted.slice(lo, end < 0 ? undefined : end + 1)]), read(hash)];
  }
  // insert: the key is known to be new. In the sorted file, each later block passes its last row on.
  const from = Math.floor(KEYS.filter((k) => k < v).length / FIT), had = new Set(path.map((b) => b.id));
  const tail = chain[chain.length - 1], grow = tail.rows.length === FIT;
  return [
    [{ id: heap[heap.length - 1].id }, { id: heap[heap.length - 1].id, write: true }],
    [...read(path), ...sorted.slice(from).flatMap((b): Move[] => [...(had.has(b.id) ? [] : [{ id: b.id }]), { id: b.id, write: true }])],
    [...read(chain), { id: tail.id, write: true }, ...(grow ? [{ id: `h${v % BUCKETS}.${chain.length}`, write: true }] : [])],
  ];
}

const JOBS: [Job, string][] = [["find", "find one key"], ["range", "find a range"], ["insert", "insert a new key"]];
const NAMES = ["Heap file", "Sorted file", "Hash file"], NOTES = ["in order of arrival", "ordered by key", "bucket = key mod 7"];
const many = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function BlockReadsLab() {
  const [job, setJob] = useState<Job>("find");
  const [v, setV] = useState(41);
  const [step, setStep] = useState(Infinity);
  const there = KEYS.includes(v), refuse = job === "insert" && there;
  const all: Move[][] = refuse ? [[], [], []] : moves(job, v), most = Math.max(...all.map((m) => m.length)), done = step >= most;
  const files = build(job === "insert" && !refuse && done ? [...KEYS, v] : KEYS);
  const hits = KEYS.filter((k) => (job === "range" ? k >= v && k <= v + WIDE : k === v)).sort((a, b) => a - b), lit = (k: number) => (job === "insert" ? k === v : hits.includes(k));
  const costs = all.map((m) => m.length), best = Math.min(...costs);
  const winners = NAMES.filter((_, i) => costs[i] === best).map((n) => n.toLowerCase());
  const found = job === "range" ? `${hits.length ? `${many(hits.length, "row")}: ${hits.join(", ")}` : "No rows"}.` : job === "find" ? `${v} is ${there ? "there" : "not there"}.` : `${v} is in place.`;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {JOBS.map(([id, name]) => <button key={id} className={`pick${job === id ? " on" : ""}`} style={job === id ? undefined : { background: "var(--surface-2)" }} aria-pressed={job === id} onClick={() => { setJob(id); setStep(Infinity); }}>{name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14.5, color: "var(--ink)" }}>
        {job === "range" ? <>keys from <b>{v}</b> to <b>{v + WIDE}</b></> : <>key <b>{v}</b></>}
        <input type="range" min={10} max={job === "range" ? 99 - WIDE : 99} value={v} aria-label={job === "range" ? "start of the range" : "key"} onChange={(e) => { setV(Number(e.target.value)); setStep(Infinity); }} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
      </label>
      {files.map((blocks, f) => {
        const seen = all[f].slice(0, step), reads = seen.filter((m) => !m.write).map((m) => m.id), wrote = new Set(seen.filter((m) => m.write).map((m) => m.id));
        return (
          <div key={NAMES[f]} style={{ marginTop: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 14px", fontSize: 14.5, color: "var(--ink)", marginBottom: 6 }}>
              <span><b>{NAMES[f]}</b> <span style={{ color: "var(--muted)" }}>{NOTES[f]}</span></span>
              <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{many(reads.length, "read")}{wrote.size > 0 && `, ${many(wrote.size, "write")}`}{seen.length < all[f].length && " so far"}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(70px, 1fr))", gap: "9px 6px" }}>
              {blocks.map((b) => {
                const nr = reads.indexOf(b.id) + 1, w = wrote.has(b.id), on = nr > 0 || w;
                return (
                  <div key={b.id} role="group" aria-label={`${b.label}: ${b.rows.join(", ") || "empty"}${nr ? `, read as number ${nr}` : ""}${w ? ", written" : ""}`} style={{ position: "relative", maxWidth: 96, border: `2px solid ${on ? "var(--c-metrics)" : "var(--border)"}`, borderRadius: 9, padding: "2px 2px 3px", background: on ? "color-mix(in srgb, var(--c-metrics) 13%, var(--surface))" : "var(--surface)", transition: "background-color var(--t-2), border-color var(--t-2)" }}>
                    <div style={{ fontSize: 12.5, color: "var(--muted)", paddingLeft: 3 }}>{b.label}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, fontSize: 14.5, textAlign: "center", fontVariantNumeric: "tabular-nums", minHeight: 22, color: "var(--ink)" }}>
                      {b.rows.map((k) => <span key={k} style={on && lit(k) ? { background: "var(--c-metrics)", color: "var(--surface)", fontWeight: 700, borderRadius: 5 } : undefined}>{k}</span>)}
                    </div>
                    {nr > 0 && <span aria-hidden="true" style={{ position: "absolute", top: -9, right: -4, minWidth: 19, height: 19, borderRadius: 10, display: "grid", placeItems: "center", fontSize: 12.5, fontWeight: 700, background: "var(--c-metrics)", color: "var(--surface)" }}>{nr}</span>}
                    {w && <span aria-hidden="true" style={{ position: "absolute", bottom: -8, left: -4, height: 18, padding: "0 5px", borderRadius: 9, display: "grid", placeItems: "center", fontSize: 12.5, fontWeight: 700, background: "var(--c-neural)", color: "var(--surface)" }}>w</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, margin: "18px 0 12px" }}>
        <button className="btn btn-fam" disabled={refuse} onClick={() => setStep(1)}>Go through it block by block</button>
        <button className="btn" disabled={refuse || done} onClick={() => setStep(step + 1)}>Next block</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px" }}>
        {refuse ? `There's a row ${v} already. Choose another key to insert.`
          : done ? <>{found} Fewest reads{job === "insert" && " and writes"}: {winners.join(" and ")}, with {best}.</>
          : `Step ${step} of ${most}.`}
        <div style={{ color: "var(--muted)" }}>Numbers show the order in which blocks are read, and w marks a block that is written.</div>
      </div>
    </div>
  );
}
