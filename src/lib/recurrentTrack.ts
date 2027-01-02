import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Recurrent networks — the second track of the Language & sequences family. Plan: docs/deep-learning-plan.md.
//
// Running example: sentences that keep a verb away from its subject. "the dog near the cats behind the kings runs".
// Every measured number comes from scripts/seq_cases.py and scripts/seq_tasks.py, which write src/data/seqFacts.json;
// the small trained networks that the labs run live are in src/data/seqNets.json.
const R = "/learn/recurrent-networks";

export const RECURRENT_TRACK: TrackChapter[] = [
  {
    title: "Guess what comes next",
    pages: [
      { title: "One thing after another", href: R },
      { title: "Guessing by counting", href: `${R}/guessing-by-counting` },
      { title: "How surprised was the model?", href: `${R}/how-surprised` },
      { title: "Where counting runs out", href: `${R}/where-counting-runs-out` },
    ],
  },
  {
    title: "A network with a memory",
    pages: [
      { title: "The recurrent cell", href: `${R}/the-recurrent-cell` },
      { title: "The same weights at every step", href: `${R}/the-same-weights` },
      { title: "One answer, or one per word", href: `${R}/one-answer-or-many` },
      { title: "A recurrent network by hand", href: `${R}/recurrent-by-hand` },
    ],
  },
  {
    title: "Training it",
    pages: [
      { title: "Backpropagation through time", href: `${R}/through-time` },
      { title: "A small engine that trains anything", href: `${R}/a-small-engine` },
      { title: "Cutting long sequences", href: `${R}/cutting` },
      { title: "Sentences of different lengths", href: `${R}/different-lengths` },
      { title: "Why the lesson fades", href: `${R}/why-it-fades` },
      { title: "Keeping is easy, finding is hard", href: `${R}/keeping-and-finding` },
    ],
  },
  {
    title: "Gates",
    pages: [
      { title: "A memory you add to", href: `${R}/a-memory-you-add-to` },
      { title: "The three gates of the LSTM", href: `${R}/the-lstm` },
      { title: "The forget gate’s starting value", href: `${R}/the-forget-gate` },
      { title: "The GRU", href: `${R}/the-gru` },
      { title: "Gates by hand", href: `${R}/gates-by-hand` },
      { title: "RNN, GRU or LSTM, measured", href: `${R}/which-one` },
    ],
  },
  {
    title: "Building bigger",
    pages: [
      { title: "Reading both ways", href: `${R}/both-ways` },
      { title: "Labelling every step", href: `${R}/labelling` },
      { title: "The best path through the labels", href: `${R}/best-path` },
      { title: "Labels without a timetable", href: `${R}/no-timetable` },
      { title: "Stacking layers, and dropout", href: `${R}/stacking` },
      { title: "Numbers over time", href: `${R}/numbers-over-time` },
    ],
  },
  {
    title: "From sequence to sequence",
    pages: [
      { title: "A reader and a writer", href: `${R}/reader-and-writer` },
      { title: "Learning with the answer in hand", href: `${R}/answer-in-hand` },
      { title: "Greedy and beam search", href: `${R}/beam-search` },
      { title: "Scoring a translation", href: `${R}/scoring` },
      { title: "Everything through one vector", href: `${R}/one-vector` },
      { title: "When to still use one", href: `${R}/when-to-use` },
    ],
  },
  {
    title: "Practice",
    pages: [
      { title: "Mixed set", href: `${R}/mixed-set` },
    ],
  },
];

export const RECURRENT_TOTAL = RECURRENT_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const RECURRENT_DONE = RECURRENT_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
