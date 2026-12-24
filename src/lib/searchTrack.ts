import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Search, logic and uncertainty: find a way, play against someone, conclude from what you know, and reason when you're not
// sure. Every answer is recomputed by scripts/math_check.py. Build order and reasons: docs/exam-plan.md.
// Pages with an href are built.
const at = (slug: string) => `/learn/search-and-reasoning/${slug}`;

export const SR_TRACK: TrackChapter[] = [
  {
    title: "Finding a way",
    pages: [
      { title: "States and uninformed search", href: "/learn/search-and-reasoning" },
      { title: "Uniform cost and iterative deepening", href: at("uniform-cost-and-deepening") },
      { title: "Greedy search and A*", href: at("greedy-and-a-star") },
      { title: "Heuristics you can trust", href: at("heuristics") },
    ],
  },
  {
    title: "Playing against someone",
    pages: [
      { title: "Minimax", href: at("minimax") },
      { title: "Alpha-beta pruning", href: at("alpha-beta-pruning") },
    ],
  },
  {
    title: "Logic",
    pages: [
      { title: "Propositional logic", href: at("propositional-logic") },
      { title: "Models and entailment", href: at("models-and-entailment") },
      { title: "Normal forms and resolution", href: at("normal-forms-and-resolution") },
      { title: "From sentences to predicate logic", href: at("predicate-logic") },
      { title: "Quantifiers", href: at("quantifiers") },
    ],
  },
  {
    title: "Reasoning when you're not sure",
    pages: [
      { title: "Bayesian networks", href: at("bayesian-networks") },
      { title: "Reading independence from a graph", href: at("independence-from-a-graph") },
      { title: "Variable elimination", href: at("variable-elimination") },
      { title: "Inference by sampling", href: at("inference-by-sampling") },
    ],
  },
  {
    title: "Everything together",
    pages: [
      { title: "Mixed set: search, logic & uncertainty", href: at("mixed-search-and-logic") },
      { title: "Mixed set: where subjects meet", href: at("where-subjects-meet") },
    ],
  },
];

export const SR_TOTAL = SR_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const SR_DONE = SR_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
