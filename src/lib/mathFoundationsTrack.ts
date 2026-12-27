import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Math Foundations — the Tier-0 track underneath everything else. The five
// strands from the curriculum map (linear algebra, calculus & optimization,
// probability, concentration, information theory), each built up from scratch
// with intuition + a visual + an interactive, so any prerequisite a later track
// leans on can be linked here inline. Accent = warm amber --c-fundamentals
// (this IS the fundamentals strand). Pages with an href are built.
export const MF_TRACK: TrackChapter[] = [
  {
    title: "Linear algebra",
    pages: [
      { title: "Why the math, and how to read this", href: "/learn/math-foundations" },
      { title: "Symbols and school maths", href: "/learn/math-foundations/symbols-and-school-maths" },
      { title: "Vectors, spaces and subspaces", href: "/learn/math-foundations/vectors" },
      { title: "Basis and dimension", href: "/learn/math-foundations/basis-and-dimension" },
      { title: "Norms & distance", href: "/learn/math-foundations/norms" },
      { title: "The dot product & projection", href: "/learn/math-foundations/dot-product" },
      { title: "Matrices as transformations", href: "/learn/math-foundations/matrices" },
      { title: "Matrix algebra", href: "/learn/math-foundations/matrix-multiplication" },
      { title: "Gaussian elimination", href: "/learn/math-foundations/gaussian-elimination" },
      { title: "When Ax = b has a solution", href: "/learn/math-foundations/rank-and-systems" },
      { title: "LU decomposition", href: "/learn/math-foundations/lu-decomposition" },
      { title: "Determinants", href: "/learn/math-foundations/determinants" },
      { title: "Rank, nullity and the four subspaces", href: "/learn/math-foundations/four-subspaces" },
      { title: "Eigenvalues and eigenvectors", href: "/learn/math-foundations/eigenvectors" },
      { title: "Diagonalising a matrix", href: "/learn/math-foundations/diagonalisation" },
      { title: "Orthogonal matrices and rotations", href: "/learn/math-foundations/orthogonal-matrices" },
      { title: "Projections and idempotent matrices", href: "/learn/math-foundations/projections" },
      { title: "Quadratic forms", href: "/learn/math-foundations/spd-matrices" },
      { title: "Partitioned matrices", href: "/learn/math-foundations/partitioned-matrices" },
      { title: "The singular value decomposition", href: "/learn/math-foundations/svd" },
    ],
  },
  {
    title: "Calculus & optimisation",
    pages: [
      { title: "Functions: shape, inverse and growth", href: "/learn/math-foundations/functions-and-growth" },
      { title: "Limits", href: "/learn/math-foundations/limits" },
      { title: "Derivatives: the rate of change", href: "/learn/math-foundations/derivatives" },
      { title: "The chain rule", href: "/learn/math-foundations/chain-rule" },
      { title: "Continuity and differentiability", href: "/learn/math-foundations/continuity-and-differentiability" },
      { title: "Series and Taylor expansion", href: "/learn/math-foundations/taylor-series" },
      { title: "Maxima and minima", href: "/learn/math-foundations/maxima-and-minima" },
      { title: "Optimising over an interval", href: "/learn/math-foundations/optimising-on-an-interval" },
      { title: "Integrals you need for probability", href: "/learn/math-foundations/integrals" },
      { title: "Gradients & partial derivatives", href: "/learn/math-foundations/gradients" },
      { title: "Convex sets & convex functions", href: "/learn/math-foundations/convexity" },
      { title: "Gradient descent", href: "/learn/math-foundations/gradient-descent" },
      { title: "Constrained optimisation & Lagrange multipliers", href: "/learn/math-foundations/lagrange-multipliers" },
      { title: "Duality, in one page", href: "/learn/math-foundations/duality" },
      { title: "Subgradients & non-smooth objectives", href: "/learn/math-foundations/subgradients" },
      { title: "Mixed set: linear algebra & calculus", href: "/learn/math-foundations/mixed-linear-algebra-and-calculus" },
    ],
  },
  {
    title: "Probability",
    pages: [
      { title: "Counting: orders and choices", href: "/learn/math-foundations/counting" },
      { title: "Shares, subsets and overlaps", href: "/learn/math-foundations/shares-and-overlaps" },
      { title: "Events and conditional probability", href: "/learn/math-foundations/events-and-conditioning" },
      { title: "Bayes' rule: from effect to cause", href: "/learn/math-foundations/bayes" },
      { title: "Random variables and their mass function", href: "/learn/math-foundations/random-variables" },
      { title: "Expectation and first-step thinking", href: "/learn/math-foundations/expectation-and-variance" },
      { title: "Uniform, Bernoulli and binomial", href: "/learn/math-foundations/binomial" },
      { title: "Poisson", href: "/learn/math-foundations/poisson" },
      { title: "Density: probability as area", href: "/learn/math-foundations/densities" },
      { title: "Uniform and exponential", href: "/learn/math-foundations/uniform-and-exponential" },
      { title: "Distributions you'll actually meet", href: "/learn/math-foundations/distributions" },
      { title: "Two variables at once", href: "/learn/math-foundations/joint-distributions" },
      { title: "Conditional expectation and variance", href: "/learn/math-foundations/conditional-expectation" },
      { title: "Independence, covariance & correlation", href: "/learn/math-foundations/independence" },
      { title: "The Gaussian, up close", href: "/learn/math-foundations/gaussian" },
      { title: "Moment-generating functions", href: "/learn/math-foundations/mgf" },
      { title: "The law of large numbers & the CLT", href: "/learn/math-foundations/lln-and-clt" },
      { title: "Mixed set: probability & statistics", href: "/learn/math-foundations/mixed-probability" },
    ],
  },
  {
    title: "Concentration inequalities",
    tier: 3,
    pages: [
      { title: "Markov & Chebyshev", href: "/learn/math-foundations/markov-chebyshev" },
      { title: "Hoeffding's inequality", href: "/learn/math-foundations/hoeffding" },
      { title: "Chernoff bounds", href: "/learn/math-foundations/chernoff" },
      { title: "Azuma & McDiarmid", href: "/learn/math-foundations/azuma-mcdiarmid" },
    ],
  },
  {
    title: "Information theory",
    pages: [
      { title: "Entropy: measuring surprise", href: "/learn/math-foundations/entropy" },
      { title: "Cross-entropy & KL divergence", href: "/learn/math-foundations/kl-divergence" },
      { title: "Mutual information", href: "/learn/math-foundations/mutual-information" },
      { title: "Bregman divergences", href: "/learn/math-foundations/bregman" },
    ],
  },
];

export const MF_TOTAL = MF_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const MF_DONE = MF_TRACK.reduce(
  (n, c) => n + c.pages.filter((p) => p.href).length,
  0,
);
