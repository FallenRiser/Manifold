import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Deep learning in practice — PyTorch, from the first tensor to a model that others can use. Plan: docs/deep-learning-plan.md.
//
// Running example: the 1,797 little digits that come with scikit-learn, so that every run takes seconds without a graphics card.
// Every measured number comes from scripts/practice_cases.py, which writes src/data/practiceFacts.json.
const R = "/learn/deep-learning-in-practice";

export const PRACTICE_TRACK: TrackChapter[] = [
  {
    title: "The tools",
    pages: [
      { title: "From our engine to PyTorch", href: R },
      { title: "Tensors and their shapes", href: `${R}/tensors` },
      { title: "Gradients for free", href: `${R}/gradients` },
      { title: "Layers and models", href: `${R}/layers-and-models` },
      { title: "Feeding the data", href: `${R}/feeding-the-data` },
    ],
  },
  {
    title: "A run that works",
    pages: [
      { title: "The loop, line by line", href: `${R}/the-loop` },
      { title: "Learn one batch first", href: `${R}/one-batch-first` },
      { title: "The same result twice", href: `${R}/the-same-twice` },
      { title: "Which run was that?", href: `${R}/which-run` },
      { title: "Choosing the optimiser", href: `${R}/choosing-the-optimiser` },
      { title: "Saving and carrying on", href: `${R}/saving` },
      { title: "When it won't learn", href: `${R}/when-it-wont-learn` },
    ],
  },
  {
    title: "Bigger",
    pages: [
      { title: "A graphics card in the cloud", href: `${R}/graphics-card` },
      { title: "What is it waiting for?", href: `${R}/what-is-it-waiting-for` },
      { title: "Half the digits, twice the speed", href: `${R}/half-the-digits` },
      { title: "When it doesn't fit", href: `${R}/when-it-doesnt-fit` },
      { title: "Several cards at once", href: `${R}/several-cards` },
      { title: "Shapes and memory by hand", href: `${R}/by-hand` },
    ],
  },
  {
    title: "Out of the door",
    pages: [
      { title: "Somebody else's model", href: `${R}/somebody-elses-model` },
      { title: "Trimming a network", href: `${R}/trimming` },
      { title: "Outside Python", href: `${R}/outside-python` },
      { title: "The checklist", href: `${R}/the-checklist` },
    ],
  },
];

export const PRACTICE_TOTAL = PRACTICE_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const PRACTICE_DONE = PRACTICE_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
