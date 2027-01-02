import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Optimisers — the track behind the "Optimisation" tile. Plan: docs/deep-learning-plan.md, track 12.
//
// One picture holds it together: every optimiser is four choices (which slope, what it remembers, how it scales each weight,
// how big the step is), and each page changes one of them. The labs walk over the four landscapes of src/lib/optim.ts; the
// measured numbers come from scripts/optim_cases.py by way of src/data/optimFacts.json.
const R = "/learn/optimisation";

export const OPTIM_TRACK: TrackChapter[] = [
  {
    title: "The slope and the step",
    pages: [
      { title: "What an optimiser does", href: R },
      { title: "One step: which way and how far", href: `${R}/one-step` },
      { title: "Too short, too long, and the edge between", href: `${R}/step-size` },
      { title: "Long narrow valleys", href: `${R}/narrow-valleys` },
      { title: "Descent by hand", href: `${R}/descent-by-hand` },
    ],
  },
  {
    title: "When the gradient is the trouble",
    pages: [
      { title: "Gradients that fade", href: `${R}/fading-gradients` },
      { title: "Gradients that blow up", href: `${R}/exploding-gradients` },
      { title: "Clipping: by value or by length", href: `${R}/clipping` },
      { title: "Flat places and saddles", href: `${R}/flat-places` },
      { title: "Is it the gradient or the optimiser?", href: `${R}/gradient-or-optimiser` },
    ],
  },
  {
    title: "Noise and memory",
    pages: [
      { title: "One example at a time", href: `${R}/one-example` },
      { title: "A ball with weight", href: `${R}/momentum` },
      { title: "Looking before you step", href: `${R}/nesterov` },
      { title: "Momentum by hand", href: `${R}/momentum-by-hand` },
    ],
  },
  {
    title: "A step for every weight",
    pages: [
      { title: "Often and rarely used weights", href: `${R}/adagrad` },
      { title: "Forgetting the old", href: `${R}/rmsprop` },
      { title: "Adam: memory and scale together", href: `${R}/adam` },
      { title: "Why Adam corrects its first steps", href: `${R}/first-steps` },
      { title: "AdaGrad, RMSProp and Adam by hand", href: `${R}/adaptive-by-hand` },
      { title: "Weight decay, done right", href: `${R}/adamw` },
      { title: "Where Adam goes wrong", href: `${R}/where-adam-fails` },
      { title: "AdaGrad, Adam, AdaBoost", href: `${R}/ada-names` },
    ],
  },
  {
    title: "Other ideas",
    pages: [
      { title: "Only the direction counts", href: `${R}/only-the-direction` },
      { title: "Very large batches", href: `${R}/large-batches` },
      { title: "Whole matrices at once", href: `${R}/whole-matrices` },
      { title: "Using the curvature", href: `${R}/using-curvature` },
      { title: "One weight at a time", href: `${R}/one-weight-at-a-time` },
    ],
  },
  {
    title: "The step over time",
    pages: [
      { title: "Warm up, then cool down", href: `${R}/warm-up-and-cooling` },
      { title: "The average of where you’ve been", href: `${R}/averaging` },
      { title: "Flat valleys", href: `${R}/flat-valleys` },
      { title: "Batch size and step size move together", href: `${R}/batch-and-step` },
    ],
  },
  {
    title: "Choosing",
    pages: [
      { title: "A fair race", href: `${R}/a-fair-race` },
      { title: "Which one, when", href: `${R}/which-one-when` },
      { title: "Tuning with ten tries", href: `${R}/tuning` },
    ],
  },
  {
    title: "Designing your own",
    pages: [
      { title: "Start from the fault", href: `${R}/start-from-the-fault` },
      { title: "Four parts you can swap", href: `${R}/four-parts` },
      { title: "Case 1: words that hardly ever appear", href: `${R}/case-rare-words` },
      { title: "Case 2: labels that are wildly wrong", href: `${R}/case-wrong-labels` },
      { title: "Case 3: weights that are shares", href: `${R}/case-shares` },
      { title: "Building it, in NumPy and in PyTorch", href: `${R}/building-it` },
      { title: "Proving that it works", href: `${R}/proving-it` },
      { title: "When not to", href: `${R}/when-not-to` },
      { title: "Mixed set: optimisers", href: `${R}/mixed-set` },
    ],
  },
];

export const OPTIM_TOTAL = OPTIM_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const OPTIM_DONE = OPTIM_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
