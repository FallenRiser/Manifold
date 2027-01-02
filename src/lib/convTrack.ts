import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Convolutional networks — the first track of the Images family. Plan: docs/deep-learning-plan.md.
//
// Running examples: the digits of scikit-learn on a larger canvas, and two CC0 photographs (src/lib/photos.ts). Every
// measured number comes from scripts/conv_cases.py, which writes src/data/convFacts.json; the small trained networks that
// the labs run live are in src/data/convNets.json.
const R = "/learn/convolutional-networks";

export const CONV_TRACK: TrackChapter[] = [
  {
    title: "Why pictures are different",
    pages: [
      { title: "A picture is a grid of numbers", href: R },
      { title: "What a plain network gets wrong", href: `${R}/plain-networks` },
      { title: "A small window that slides", href: `${R}/the-window` },
      { title: "Finding edges by hand", href: `${R}/edges-by-hand` },
    ],
  },
  {
    title: "The layer",
    pages: [
      { title: "The rim, and bigger steps", href: `${R}/rim-and-steps` },
      { title: "Many filters at once", href: `${R}/many-filters` },
      { title: "Sizes and weights by hand", href: `${R}/sizes-by-hand` },
      { title: "Pooling", href: `${R}/pooling` },
      { title: "How much can one unit see?", href: `${R}/the-view` },
      { title: "One big matrix with shared weights", href: `${R}/shared-weights` },
      { title: "The backward pass", href: `${R}/backward` },
    ],
  },
  {
    title: "Testing the promises",
    pages: [
      { title: "Does it ignore where things are?", href: `${R}/where-things-are` },
      { title: "Bending the training pictures", href: `${R}/bending` },
      { title: "Two pictures in one", href: `${R}/two-in-one` },
      { title: "What the filters learned", href: `${R}/what-filters-learned` },
      { title: "Where is it looking?", href: `${R}/where-it-looks` },
    ],
  },
  {
    title: "Famous designs",
    pages: [
      { title: "From LeNet to VGG", href: `${R}/lenet-to-vgg` },
      { title: "Windows of one pixel", href: `${R}/one-pixel` },
      { title: "Residual networks, in place", href: `${R}/residual` },
      { title: "Light networks for phones", href: `${R}/light` },
      { title: "What modern ones kept", href: `${R}/modern` },
    ],
  },
  {
    title: "In practice",
    pages: [
      { title: "A training recipe", href: `${R}/recipe` },
      { title: "Borrowing a trained network", href: `${R}/borrowing` },
      { title: "Very few pictures", href: `${R}/few-pictures` },
      { title: "Sliding over text and sound", href: `${R}/text-and-sound` },
      { title: "Moving pictures", href: `${R}/moving-pictures` },
      { title: "Tiny changes, wrong answers", href: `${R}/tiny-changes` },
      { title: "The playbook", href: `${R}/playbook` },
      { title: "Mixed set", href: `${R}/mixed-set` },
    ],
  },
];

export const CONV_TOTAL = CONV_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const CONV_DONE = CONV_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
