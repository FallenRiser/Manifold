"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LR_TRACK, LR_TOTAL, LR_DONE } from "@/lib/linearRegressionTrack";
import type { TrackChapter } from "@/lib/linearRegressionTrack";
import { getRead, markRead, setLastVisit } from "@/lib/progress";

const TIER_NAMES: Record<number, string> = { 1: "Intuition", 2: "Practitioner", 3: "Theory" };

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function TrackSidebar({
  track = LR_TRACK,
  title = "Linear regression",
  accent = "var(--c-regression)",
  done = LR_DONE,
  total = LR_TOTAL,
}: {
  track?: TrackChapter[];
  title?: string;
  accent?: string;
  done?: number;
  total?: number;
} = {}) {
  const pathname = usePathname();
  // loaded after mount so SSR markup matches the first client render
  const [read, setRead] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    setRead(markRead(pathname));
    const page = track.flatMap((c) => c.pages).find((p) => p.href === pathname);
    if (page) setLastVisit({ path: pathname, pageTitle: page.title, trackTitle: title, accent });
  }, [pathname, track, title, accent]);

  useEffect(() => {
    // refresh when another tab records progress
    const onStorage = () => setRead(getRead());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // One highlight that travels, rather than a background that jumps: it is measured against the
  // current link, and the sidebar scrolls itself so that link is in view on a long track.
  const nav = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);
  useBeforePaint(() => {
    const here = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav.current || !here) return setPill(null);
    const measure = () => {
      const a = here.getBoundingClientRect(), b = nav.current!.getBoundingClientRect();
      if (a.height) setPill({ top: a.top - b.top, height: a.height });
    };
    measure();
    const box = nav.current.closest<HTMLElement>(".lesson-aside, .lesson-drawer-panel");
    if (box) {
      const a = here.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (a.top < b.top + 60 || a.bottom > b.bottom - 60) box.scrollTop += a.top - b.top - box.clientHeight / 2;
    }
    const ro = new ResizeObserver(measure);
    ro.observe(nav.current);
    return () => ro.disconnect();
  }, [pathname, read]); // the read ticks can push a title onto a second line

  const builtHrefs = track.flatMap((c) => c.pages).filter((p) => p.href).map((p) => p.href!);
  const readCount = read ? builtHrefs.filter((h) => read[h]).length : 0;

  return (
    <nav ref={nav} aria-label={`${title} track`} className="track-nav" style={{ ["--track" as string]: accent }}>
      {pill && <span className="track-pill" style={{ translate: `0 ${pill.top}px`, height: pill.height }} aria-hidden="true" />}
      <div className="track-name"><i />{title}</div>
      <div className="track-bar"><i style={{ width: `${(readCount / Math.max(1, done)) * 100}%` }} /></div>
      <div className="track-count">
        {read ? `${readCount} of ${done} pages read` : `${done} / ${total} pages`}
      </div>

      {track.map((chapter) => (
        <div key={chapter.title}>
          <div className="track-chapter">
            <span>{chapter.title}</span>
            {chapter.tier && (
              <span className={`tier tier-${chapter.tier}`} title={`Tier ${chapter.tier} · ${TIER_NAMES[chapter.tier]}`}>
                T{chapter.tier}
              </span>
            )}
          </div>
          <div className="track-pages">
            {chapter.pages.map((page) => {
              if (!page.href) return <div key={page.title} className="track-link soon">{page.title}</div>;
              const isRead = Boolean(read && read[page.href]);
              return (
                <Link
                  key={page.title}
                  href={page.href}
                  className={`track-link${isRead ? " read" : ""}`}
                  aria-current={page.href === pathname ? "page" : undefined}
                >
                  <span>{page.title}</span>
                  {isRead && <span className="track-tick" aria-label="read">✓</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
