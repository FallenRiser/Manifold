import type { TrackChapter } from "@/lib/linearRegressionTrack";

// GANs — the second track of the Generative models family. Plan: docs/deep-learning-plan.md.
//
// Running example: a ring of eight clusters that the forger has to imitate, and the little digits of scikit-learn.
// Every measured number comes from scripts/gan_cases.py, which writes into src/data/genFacts.json and genNets.json.
const R = "/learn/gans";

export const GAN_TRACK: TrackChapter[] = [
  {
    title: "The game",
    pages: [
      { title: "A forger and a detective", href: R },
      { title: "The game as one formula", href: `${R}/the-formula` },
      { title: "The best possible detective", href: `${R}/the-best-detective` },
      { title: "What the forger is really minimising", href: `${R}/what-the-forger-minimises` },
      { title: "The game by hand", href: `${R}/by-hand` },
    ],
  },
  {
    title: "Why it's hard",
    pages: [
      { title: "When the detective is too good", href: `${R}/too-good` },
      { title: "Stuck on one trick", href: `${R}/one-trick` },
      { title: "Moving earth instead (Wasserstein)", href: `${R}/moving-earth` },
      { title: "Keeping the detective gentle", href: `${R}/a-gentle-detective` },
    ],
  },
  {
    title: "Using them",
    pages: [
      { title: "GANs for pictures", href: `${R}/pictures` },
      { title: "Asking for something", href: `${R}/on-request` },
      { title: "From horse to zebra", href: `${R}/without-pairs` },
      { title: "From blurred to sharp", href: `${R}/blurred-to-sharp` },
      { title: "Scoring made-up pictures", href: `${R}/scoring` },
      { title: "When they still win", href: `${R}/when-they-win` },
    ],
  },
];

export const GAN_TOTAL = GAN_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const GAN_DONE = GAN_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
