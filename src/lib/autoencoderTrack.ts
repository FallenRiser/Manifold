import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Autoencoders & VAEs — the first track of the Generative models family. Plan: docs/deep-learning-plan.md.
//
// Running example: the 1,797 little digits of scikit-learn, 8 by 8 pixels, squeezed into two numbers and rebuilt.
// Every measured number comes from scripts/gen_cases.py (src/data/genFacts.json); the networks that the labs run live are in
// src/data/genNets.json, and src/lib/gen.ts does their arithmetic.
const R = "/learn/autoencoders";

export const AUTOENCODER_TRACK: TrackChapter[] = [
  {
    title: "Squeeze and rebuild",
    pages: [
      { title: "Squeeze it, then rebuild it", href: R },
      { title: "Without a bend, it's PCA", href: `${R}/without-a-bend` },
      { title: "Beyond PCA, measured", href: `${R}/beyond-pca` },
      { title: "Repairing noise", href: `${R}/repairing-noise` },
      { title: "Few units at a time", href: `${R}/few-units` },
      { title: "Spotting the odd one out", href: `${R}/the-odd-one-out` },
    ],
  },
  {
    title: "Making new ones",
    pages: [
      { title: "Holes in the map", href: `${R}/holes-in-the-map` },
      { title: "A story with a hidden cause", href: `${R}/a-hidden-cause` },
      { title: "The bound you can climb (ELBO)", href: `${R}/the-bound` },
      { title: "ELBO and KL by hand", href: `${R}/bound-by-hand` },
      { title: "Moving the randomness aside", href: `${R}/moving-the-dice` },
      { title: "A VAE, cell by cell", href: `${R}/cell-by-cell` },
      { title: "Why it's blurry", href: `${R}/why-blurry` },
      { title: "One dial, two failures", href: `${R}/two-failures` },
      { title: "Which digit, please?", href: `${R}/which-digit` },
      { title: "Codes from a fixed list (VQ)", href: `${R}/a-fixed-list` },
    ],
  },
  { title: "Judgement", pages: [{ title: "When to use which", href: `${R}/when-to-use` }] },
];

export const AUTOENCODER_TOTAL = AUTOENCODER_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const AUTOENCODER_DONE = AUTOENCODER_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
