import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Mastery-depth track for polynomial & basis-function regression — the bridge from
// straight-line linear models to flexible non-linear curves, without leaving the
// comfort of least squares. The throughline: a non-linear fit is still *linear in the
// parameters* once you expand the features through a basis. Pages with an href are
// built; the rest are the planned roadmap (greyed in the sidebar).
export const POLY_TRACK: TrackChapter[] = [
  {
    title: "Bending the line",
    tier: 1,
    pages: [
      { title: "Why straight lines fail", href: "/learn/polynomial-regression" },
      { title: "Polynomial regression", href: "/learn/polynomial-regression/polynomial-features" },
      { title: "Still linear in the parameters", href: "/learn/polynomial-regression/linear-in-parameters" },
    ],
  },
  {
    title: "The basis-function view",
    tier: 2,
    pages: [
      { title: "Basis functions: the big idea", href: "/learn/polynomial-regression/basis-functions" },
      { title: "The trouble with high degrees", href: "/learn/polynomial-regression/runge-and-instability" },
      { title: "Radial basis functions", href: "/learn/polynomial-regression/radial-basis-functions" },
      { title: "Piecewise: splines", href: "/learn/polynomial-regression/splines" },
      { title: "Natural & smoothing splines", href: "/learn/polynomial-regression/natural-and-smoothing-splines" },
    ],
  },
  {
    title: "Controlling flexibility",
    tier: 2,
    pages: [
      { title: "Bias–variance & the degree", href: "/learn/polynomial-regression/bias-variance-and-the-degree" },
      { title: "Choosing the number of bases", href: "/learn/polynomial-regression/choosing-the-number-of-bases" },
      { title: "Regularising the basis", href: "/learn/polynomial-regression/regularizing-the-basis" },
    ],
  },
  {
    title: "In the wild",
    tier: 2,
    pages: [
      { title: "Pipelines, scaling & leakage", href: "/learn/polynomial-regression/pipelines-scaling-and-leakage" },
      { title: "When to use it (vs kernels, trees)", href: "/learn/polynomial-regression/when-to-use-basis-regression" },
      { title: "A worked example", href: "/learn/polynomial-regression/worked-example" },
    ],
  },
];

export const POLY_TOTAL = POLY_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const POLY_DONE = POLY_TRACK.reduce(
  (n, c) => n + c.pages.filter((p) => p.href).length,
  0,
);
