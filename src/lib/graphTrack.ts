import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Networks on graphs — the eighth track of the Neural networks family. Plan: docs/deep-learning-plan.md.
//
// Running examples: a karate club of 34 people that split in two, 9,725 forum posts that answer each other, 39 molecules.
// Every measured number comes from scripts/graph_cases.py (src/data/graphFacts.json); the club and the molecules that the labs draw
// are in src/data/graphNets.json.
const R = "/learn/networks-on-graphs";

export const GRAPH_TRACK: TrackChapter[] = [
  {
    title: "Data with connections",
    pages: [
      { title: "When rows aren't separate", href: R },
      { title: "Who matters?", href: `${R}/who-matters` },
      { title: "The order of the nodes breaks things", href: `${R}/no-first-node` },
      { title: "Asking your neighbours", href: `${R}/asking-neighbours` },
      { title: "One round by hand", href: `${R}/one-round-by-hand` },
    ],
  },
  {
    title: "The layers",
    pages: [
      { title: "Averaging fairly (GCN)", href: `${R}/averaging-fairly` },
      { title: "Asking only a few", href: `${R}/asking-a-few` },
      { title: "Weighing neighbours (attention)", href: `${R}/weighing-neighbours` },
      { title: "A node, a link, a whole graph", href: `${R}/three-questions` },
      { title: "Walks become sentences", href: `${R}/walks-as-sentences` },
    ],
  },
  {
    title: "Limits",
    pages: [
      { title: "Everyone ends up the same", href: `${R}/all-the-same` },
      { title: "News from far away", href: `${R}/news-from-far` },
      { title: "Graphs it can't tell apart", href: `${R}/look-alikes` },
      { title: "Leaks through the links", href: `${R}/leaks` },
    ],
  },
  {
    title: "In the wild",
    pages: [
      { title: "Molecules", href: `${R}/molecules` },
      { title: "Recommendations", href: `${R}/recommendations` },
      { title: "Friends of different kinds", href: `${R}/kinds-of-links` },
      { title: "Against simple rivals", href: `${R}/simple-rivals` },
      { title: "When a graph is the wrong idea", href: `${R}/when-not` },
      { title: "Mixed set", href: `${R}/mixed-set` },
    ],
  },
];

export const GRAPH_TOTAL = GRAPH_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const GRAPH_DONE = GRAPH_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
