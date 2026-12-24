"use client";

import { useState } from "react";
import { fieldOf } from "@/lib/families";

// Shared lab wrapper (PROJECT.md §10.3): a "Try this:" prompt above the lab and
// an insight caption that appears only AFTER the reader has interacted — labs
// must never be pedagogically silent, but the insight must not spoil the
// interaction it rewards. Detection is generic (first pointerdown inside the
// frame), so any existing lab can be wrapped without modification.

export function LabFrame({
  tryThis,
  insight,
  accent = "var(--c-regression)",
  children,
}: {
  tryThis: React.ReactNode;
  insight: React.ReactNode;
  accent?: string;
  children: React.ReactNode;
}) {
  const [interacted, setInteracted] = useState(false);

  return (
    <div className="lab" style={{ ["--ask" as string]: accent, ["--ask-field" as string]: fieldOf(accent) }}>
      <div className="lab-try">
        <span className="ask-label">Try this</span>
        <span>{tryThis}</span>
      </div>
      <div className="lab-body" onPointerDownCapture={() => setInteracted(true)} onKeyDownCapture={() => setInteracted(true)}>
        {children}
      </div>
      {/* a grid row that opens from 0fr, so the text can be any length */}
      <div className={`lab-insight${interacted ? " on" : ""}`} aria-hidden={!interacted}>
        <div><p>{insight}</p></div>
      </div>
    </div>
  );
}
