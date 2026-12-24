import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Programming & algorithms: read code, know what it costs, and know the structures it leans on. From
// zero. Pages are built to docs/math-pedagogy-plan.md, with answers checked by scripts/math_check.py,
// which RUNS the code shown in every problem. Build order and reasons: docs/exam-plan.md.
// Pages with an href are built.
const at = (slug: string) => `/learn/programming-and-algorithms/${slug}`;

export const ALG_TRACK: TrackChapter[] = [
  {
    title: "Reading Python",
    pages: [
      { title: "Names and what they point to", href: "/learn/programming-and-algorithms" },
      { title: "Operators and truth", href: at("operators-and-truth") },
      { title: "Strings and slices", href: at("strings-and-slices") },
      { title: "Lists, sets and dictionaries", href: at("lists-sets-and-dictionaries") },
      { title: "Loops, comprehensions and generators", href: at("loops-and-comprehensions") },
      { title: "Arguments and errors", href: at("arguments-and-errors") },
      { title: "Scope and closures", href: at("scope-and-closures") },
      { title: "Classes and objects", href: at("classes-and-objects") },
      { title: "Reading recursion", href: at("reading-recursion") },
      { title: "Growth rates and recurrences", href: at("growth-rates-and-recurrences") },
    ],
  },
  {
    title: "Structures",
    pages: [
      { title: "Stacks", href: at("stacks") },
      { title: "Queues and deques", href: at("queues-and-deques") },
      { title: "Linked lists", href: at("linked-lists") },
      { title: "Binary trees: shape and counting", href: at("binary-trees") },
      { title: "Tree traversals", href: at("tree-traversals") },
      { title: "Binary search trees", href: at("binary-search-trees") },
      { title: "Heaps", href: at("heaps") },
      { title: "Hash tables", href: at("hash-tables") },
    ],
  },
  {
    title: "Searching and sorting",
    pages: [
      { title: "Linear and binary search", href: at("linear-and-binary-search") },
      { title: "Selection, bubble and insertion sort", href: at("simple-sorts") },
      { title: "Merge sort", href: at("merge-sort") },
      { title: "Quicksort", href: at("quicksort") },
    ],
  },
  {
    title: "Graphs",
    pages: [
      { title: "Graphs and paths", href: at("graphs-and-paths") },
      { title: "Trails that use every edge", href: at("euler-trails") },
      { title: "Breadth-first search", href: at("breadth-first-search") },
      { title: "Depth-first search", href: at("depth-first-search") },
      { title: "Bridges and strong pieces", href: at("bridges-and-strong-pieces") },
      { title: "Topological order", href: at("topological-order") },
      { title: "Shortest paths with weights", href: at("shortest-paths-with-weights") },
      { title: "All pairs at once", href: at("all-pairs-shortest-paths") },
    ],
  },
  {
    title: "Everything together",
    pages: [
      { title: "Mixed set: programming & algorithms", href: at("mixed-programming") },
    ],
  },
];

export const ALG_TOTAL = ALG_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const ALG_DONE = ALG_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
