import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Statistical inference — the Foundations track for "is this number real?". Accent = amber
// --c-fundamentals, beside Math foundations. Plan and authority: docs/statistical-inference-plan.md.
//
// One running world for the whole track (INFERENCE_SETUP): 100,000 future cases with the true
// accuracies known, so every interval and test can be checked against the truth it is estimating.
// Concept pages are built to docs/math-pedagogy-plan.md (worked examples + a three-band problem set,
// answers verified by scripts/math_check.py). Pages with an href are built.
export const INF_TRACK: TrackChapter[] = [
  {
    title: "Sample and population",
    pages: [
      { title: "Every score is a sample", href: "/learn/statistical-inference" },
      { title: "Describing a sample: centre and spread", href: "/learn/statistical-inference/describing-a-sample" },
      { title: "Estimators, bias and the n − 1", href: "/learn/statistical-inference/estimators-and-bias" },
      { title: "The CDF and its inverse", href: "/learn/statistical-inference/the-cdf" },
    ],
  },
  {
    title: "The three distributions every test uses",
    pages: [
      { title: "The standard normal and z-scores", href: "/learn/statistical-inference/the-standard-normal" },
      { title: "The chi-squared distribution", href: "/learn/statistical-inference/the-chi-squared-distribution" },
      { title: "Student's t", href: "/learn/statistical-inference/students-t" },
    ],
  },
  {
    title: "Confidence intervals",
    pages: [
      { title: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
      { title: "Intervals when σ is unknown", href: "/learn/statistical-inference/t-intervals" },
      { title: "An interval for an accuracy", href: "/learn/statistical-inference/accuracy-intervals" },
    ],
  },
  {
    title: "Hypothesis tests",
    pages: [
      { title: "The logic of a test", href: "/learn/statistical-inference/the-logic-of-a-test" },
      { title: "z-tests", href: "/learn/statistical-inference/z-tests" },
      { title: "t-tests", href: "/learn/statistical-inference/t-tests" },
      { title: "Chi-squared tests", href: "/learn/statistical-inference/chi-squared-tests" },
      { title: "Power and sample size", href: "/learn/statistical-inference/power-and-sample-size" },
    ],
  },
  {
    title: "Inference for model evaluation",
    pages: [
      { title: "Two models, one test set", href: "/learn/statistical-inference/two-models-one-test-set" },
      { title: "Comparing across folds", href: "/learn/statistical-inference/comparing-across-folds" },
      { title: "When there is no formula", href: "/learn/statistical-inference/when-there-is-no-formula" },
      { title: "Many comparisons", href: "/learn/statistical-inference/many-comparisons" },
      { title: "Which test, and the checklist", href: "/learn/statistical-inference/which-test" },
    ],
  },
];

export const INF_TOTAL = INF_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const INF_DONE = INF_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
