import type { TrackChapter } from "@/lib/linearRegressionTrack";

// The last stretch: what to study in which order, two full papers against the clock, and one page per subject for the
// final days. It teaches nothing new, so it has no labs and no proofs; everything in it points back at a page that does.
const at = (slug: string) => `/learn/revision/${slug}`;

export const REV_TRACK: TrackChapter[] = [
  {
    title: "The study route",
    pages: [{ title: "Everything, in study order", href: "/learn/revision" }],
  },
  {
    title: "Against the clock",
    pages: [
      { title: "Timed paper one", href: at("paper-one") },
      { title: "Timed paper two", href: at("paper-two") },
    ],
  },
  {
    title: "On one page",
    pages: [
      { title: "Probability and statistics", href: at("probability-and-statistics") },
      { title: "Linear algebra", href: at("linear-algebra") },
      { title: "Calculus", href: at("calculus") },
      { title: "Programming and algorithms", href: at("programming-and-algorithms") },
      { title: "Databases", href: at("databases") },
      { title: "Machine learning", href: at("machine-learning") },
      { title: "Search, logic and uncertainty", href: at("search-and-logic") },
      { title: "What books call it", href: at("names") },
    ],
  },
];

export const REV_TOTAL = REV_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const REV_DONE = REV_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
