"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { trackOf } from "@/lib/families";
import { glideCharts } from "@/lib/glide";

// Shared lesson chrome for every track layout. Desktop: sticky sidebar +
// content grid (styles live in globals.css under .lesson-shell). Mobile
// (≤900px): the aside is hidden and a fixed "Contents" button opens the same
// sidebar in a left-slide drawer. The sidebar node is rendered in both places;
// TrackSidebar's progress effects are idempotent so the double mount is safe.

export function LessonShell({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const { family, opener } = trackOf(pathname);
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  // every chart on the page moves to its new values instead of jumping (lib/glide.ts)
  useEffect(() => (page.current ? glideCharts(page.current) : undefined), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lesson-stage" data-fam={family} data-opener={opener || undefined}>
    <div className="lesson-shell">
      <aside className="lesson-aside">{sidebar}</aside>
      <div ref={page} className="lesson-page">{children}</div>

      <button
        type="button"
        className="lesson-drawer-btn"
        aria-label="Open track contents"
        onClick={() => setOpen(true)}
      >
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <path d="M2 3.5h11M2 7.5h11M2 11.5h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        Contents
      </button>

      <div
        className={`lesson-drawer${open ? " open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-label="Track contents"
      >
        <div className="lesson-drawer-backdrop" onClick={() => setOpen(false)} />
        <div className="lesson-drawer-panel" onClick={(e) => {
          // close when a chapter link inside the sidebar is tapped
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}>
          <button
            type="button"
            className="lesson-drawer-close"
            aria-label="Close contents"
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
          {sidebar}
        </div>
      </div>
    </div>
    </div>
  );
}
