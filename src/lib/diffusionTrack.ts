import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Diffusion & flows — the third track of the Generative models family. Plan: docs/deep-learning-plan.md.
//
// Running example: the ring of eight clusters from the GAN track, three clouds with labels, and the little digits.
// Every measured number comes from scripts/diff_cases.py (src/data/diffFacts.json); the networks that the labs run live are in
// src/data/diffNets.json, and src/lib/diffuse.ts does their arithmetic.
const R = "/learn/diffusion";

export const DIFFUSION_TRACK: TrackChapter[] = [
  {
    title: "Ruin and repair",
    pages: [
      { title: "Ruin it slowly, then learn to undo it", href: R },
      { title: "Adding noise, step by step", href: `${R}/adding-noise` },
      { title: "Jumping to any step", href: `${R}/any-step` },
      { title: "How fast to ruin it", href: `${R}/how-fast` },
      { title: "Learning to undo one step", href: `${R}/undoing-one-step` },
      { title: "The loss: guess the noise", href: `${R}/guess-the-noise` },
      { title: "One step by hand", href: `${R}/one-step-by-hand` },
      { title: "Why that loss is right", href: `${R}/why-that-loss` },
    ],
  },
  {
    title: "Drawing samples",
    pages: [
      { title: "From noise to a picture", href: `${R}/from-noise` },
      { title: "Fewer steps", href: `${R}/fewer-steps` },
      { title: "One step instead of fifty", href: `${R}/one-jump` },
      { title: "Arrows towards the data", href: `${R}/arrows` },
    ],
  },
  {
    title: "Pictures",
    pages: [
      { title: "A network that knows the time", href: `${R}/knowing-the-time` },
      { title: "Training on small pictures", href: `${R}/small-pictures` },
      { title: "Pushing towards a label", href: `${R}/guidance` },
      { title: "Working in a small space", href: `${R}/a-small-space` },
      { title: "From words to pictures", href: `${R}/from-words` },
      { title: "Fill the hole", href: `${R}/fill-the-hole` },
    ],
  },
  {
    title: "Other roads",
    pages: [
      { title: "Straight paths (flow matching)", href: `${R}/straight-paths` },
      { title: "Stretching a bell curve (normalising flows)", href: `${R}/stretching` },
      { title: "One pixel after another", href: `${R}/pixel-by-pixel` },
      { title: "Four generators, one test", href: `${R}/four-generators` },
    ],
  },
  {
    title: "Judgement",
    pages: [
      { title: "Fakes, ownership and marks", href: `${R}/fakes-and-marks` },
      { title: "The generative playbook", href: `${R}/playbook` },
      { title: "Mixed set", href: `${R}/mixed-set` },
    ],
  },
];

export const DIFFUSION_TOTAL = DIFFUSION_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const DIFFUSION_DONE = DIFFUSION_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
