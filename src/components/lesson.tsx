import Link from "next/link";
import { BandShape } from "./BandShape";
import { UsualNames } from "./UsualNames";
import { fieldOf } from "@/lib/families";

// Shared lesson-page primitives (PROJECT.md §10.5). Every lesson page uses these
// instead of copy-pasted inline styles, so global design changes are one-file edits.

// The band every lesson opens on. Colour, height and the drawing all come from the track (data-fam,
// data-opener and the slug, set by LessonShell), so a page only supplies its words. On a track's
// opening page the band holds the introduction too; inside the track it is shorter and the
// introduction becomes the first thing you read under it.
export function LessonHeader({
  chips,
  title,
  intro,
}: {
  /** the family, then the level: "Beginner", "Core idea", "Practitioner", "Theory", "Case study" or "Practice".
   *  A capstone says "Capstone", then its act. The band colours them, so they are only words. */
  chips: string[];
  title: React.ReactNode;
  intro: React.ReactNode;
}) {
  return (
    <div className="lesson-band">
      <div className="band-top">
        <BandShape />
        <div className="band-chips">
          {chips.map((c) => (
            <span key={c} className="band-chip">{c}</span>
          ))}
        </div>
        <h1 className="band-title">{title}</h1>
      </div>
      <p className="band-intro">{intro}</p>
      <UsualNames />
    </div>
  );
}

export function Callout({
  color,
  title,
  children,
}: {
  color: string;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="note" style={{ background: fieldOf(color) }}>
      <div className="note-title" style={{ color }}>{title}</div>
      <div className="note-body">{children}</div>
    </div>
  );
}

// A collapsible "Go deeper ▾" aside holding a FULL derivation (PROJECT.md §4:
// "collapsible Go deeper ▾ Tier-3 asides"). Doctrine: theory is opt-in, never a
// gate — the main flow carries the statement, the intuition, and the one
// load-bearing step; everything inside a <Proof> is the complete argument for
// readers who want it. Native <details> so it needs no client JS, keeps the page
// a server component, and stays keyboard- and search-accessible.
export function Proof({
  title = "the full derivation",
  color = "var(--fam, var(--c-metrics))",
  children,
}: {
  /** what's inside, e.g. "why boundedness gives an exponential bound" */
  title?: React.ReactNode;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <details
      className="proof-aside"
      style={{
        background: `color-mix(in srgb, ${color} 6%, var(--surface))`,
        border: `1px solid color-mix(in srgb, ${color} 20%, var(--border))`,
        borderRadius: 12,
        padding: "11px 15px",
        margin: "1.4rem 0",
      }}
    >
      <summary
        className="font-display"
        style={{ fontSize: 13, fontWeight: 500, color, cursor: "pointer", listStyle: "none" }}
      >
        <span className="proof-caret" aria-hidden="true">▸</span> Go deeper — {title}
      </summary>
      <div
        style={{
          color: "var(--muted)",
          fontSize: 14.5,
          lineHeight: 1.65,
          paddingTop: 10,
          marginTop: 10,
          borderTop: `1px solid color-mix(in srgb, ${color} 16%, var(--border))`,
        }}
      >
        {children}
      </div>
    </details>
  );
}

// The way on and the way back. A page gives the name its neighbour has in the sidebar and nothing else:
// the arrows and the word "Next" are the same everywhere because they are written here. On the last page
// of a track `lead` says what is different ("Next track:", or nothing at all for the map).
// `node scripts/tracks.mjs` compares every link with the track outlines.
export function PrevNext({
  prev,
  next,
}: {
  prev?: { href: string; label: string };
  next?: { href: string; label: string; lead?: string };
}) {
  return (
    <nav className="prevnext" aria-label="Previous and next page">
      {prev ? <Link href={prev.href} className="go-back">← {prev.label}</Link> : <span />}
      {next && <Link href={next.href} className="go-next">{next.lead ?? "Next:"} {next.label} →</Link>}
    </nav>
  );
}
