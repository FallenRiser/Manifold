"use client";

import { useState } from "react";
import { fieldOf } from "@/lib/families";

// Predict-before-you-drag (PROJECT.md §4): a one-line prediction the reader
// commits to BEFORE the lab below reveals the truth. Deliberately gives no
// verdict — the interaction itself is the reveal.

export function PredictPrompt({
  prompt,
  options,
  accent = "var(--c-regression)",
  nudge = "Locked in. Now try it below and see if you were right.",
}: {
  prompt: React.ReactNode;
  options: string[];
  accent?: string;
  nudge?: React.ReactNode;
}) {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="ask ask-predict" style={{ ["--ask" as string]: accent, background: fieldOf(accent) }}>
      <div className="ask-label">Predict first</div>
      <div className="ask-q"><span>{prompt}</span></div>
      <div className="picks">
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => setPicked(i)}
            disabled={picked !== null}
            className={`pick${picked === null ? "" : picked === i ? " on" : " dim"}`}
          >
            {opt}
          </button>
        ))}
      </div>
      {picked !== null && <div className="ask-why" role="status">{nudge}</div>}
    </div>
  );
}
