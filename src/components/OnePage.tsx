"use client";

import Link from "next/link";
import { useState } from "react";

// A subject on one page, for the last days: what you see on the left, what to do about it on the right. Covering the right side
// turns the page into a test, one line at a time. Printed, it fits a sheet of paper (the @media print rules in globals.css).

export type Line = {
  /** what a question says or asks for */
  see: React.ReactNode;
  /** the rule, as short as it gets */
  know: React.ReactNode;
  /** the mistake that costs marks here */
  trap?: React.ReactNode;
  /** the page that teaches it */
  from: { href: string; label: string };
};
/** a table has no answers to hide line by line, so it's covered as a whole */
export type Block = { title: string; lines?: Line[]; table?: { head: React.ReactNode[]; rows: React.ReactNode[][] } };

export function OnePage({ blocks, accent }: { blocks: Block[]; accent: string }) {
  const [covered, setCovered] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const all = blocks.reduce((n, b) => n + (b.lines?.length ?? (b.table ? 1 : 0)), 0);
  const cover = (on: boolean) => { setCovered(on); setOpen([]); };
  const hides = (key: string) => covered && !open.includes(key);

  return (
    <div className="onepage" style={{ ["--ask" as string]: accent }}>
      <div className="onepage-top">
        <button className={`btn${covered ? "" : " btn-main"}`} aria-pressed={covered} onClick={() => cover(!covered)}>{covered ? "Show everything" : "Cover the answers"}</button>
        <button className="btn" onClick={() => window.print()}>Print it</button>
        <span role="status">{covered ? `Say each one aloud, then look. ${open.length} of ${all} uncovered.` : `${all} things to know`}</span>
      </div>
      {blocks.map((b) => (
        <section key={b.title}>
          <h2>{b.title}</h2>
          {b.lines?.map((l, i) => {
            const key = `${b.title} ${i}`;
            return (
              <div key={key} className="onepage-line">
                <div className="onepage-see">{l.see}</div>
                {hides(key) ? (
                  <button className="onepage-cover" onClick={() => setOpen([...open, key])}>Look</button>
                ) : (
                  <div className="onepage-know">
                    <div>{l.know}</div>
                    {l.trap && <div className="onepage-trap"><b>Careful:</b> {l.trap}</div>}
                    <Link href={l.from.href} className="onepage-from">{l.from.label}</Link>
                  </div>
                )}
              </div>
            );
          })}
          {b.table && (hides(b.title) ? (
            <button className="onepage-cover" onClick={() => setOpen([...open, b.title])}>Look</button>
          ) : (
            <div className="onepage-scroll">
              <table className="onepage-table">
                <thead><tr>{b.table.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>{b.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
