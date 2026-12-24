"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAnswers, saveAnswer, type Attempt } from "@/lib/answers";

const DAY = 86400000;
const ago = (at: number) => {
  const d = Math.floor((Date.now() - at) / DAY);
  return d < 1 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
};

export function ComeBack() {
  const [all, setAll] = useState<Record<string, Attempt> | null>(null);
  useEffect(() => setAll(getAnswers()), []);
  if (!all) return <div className="come-back" />;

  const entries = Object.entries(all);
  const missed = entries.filter(([, a]) => !a.ok).sort((a, b) => a[1].at - b[1].at);
  const pages = [...new Set(missed.map(([k]) => k.split("#")[0]))];

  return (
    <div className="come-back">
      <p className="come-back-count">
        {entries.length === 0
          ? "Nothing here yet. Answer a problem on any page that has them, and this list starts keeping track."
          : missed.length === 0
            ? `All clear. You have solved ${entries.length} problem${entries.length === 1 ? "" : "s"} and none are waiting.`
            : `${missed.length} waiting, ${entries.length - missed.length} solved. The oldest come first.`}
      </p>
      {pages.map((p) => {
        const rows = missed.filter(([k]) => k.startsWith(`${p}#`));
        return (
          <section key={p}>
            <h2><Link href={p}>{rows[0][1].page}</Link></h2>
            {rows.map(([k, a]) => (
              <div key={k} className="come-back-row">
                <Link href={k}>{a.text}{a.text.length >= 130 ? "…" : ""}</Link>
                <span>{ago(a.at)}</span>
                <button
                  className="btn"
                  onClick={() => { saveAnswer(k, null); setAll(getAnswers()); }}
                >
                  Remove
                </button>
              </div>
            ))}
          </section>
        );
      })}
      <p className="come-back-foot">Kept in this browser only. Clearing your browser&rsquo;s data clears the list.</p>
    </div>
  );
}
