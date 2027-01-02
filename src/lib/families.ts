// Which colour world each track lives in. LessonShell puts the family on the page as data-fam, and
// palette.css turns that into --fam, --fam-field, --fam-pop, --band and the rest. The band's drawing
// (components/BandShape.tsx) is keyed by the track slug itself, so every track has its own.

export type Family =
  | "regression" | "classification" | "clustering" | "trees" | "neural" | "dimred" | "rl"
  | "fundamentals" | "metrics" | "theory" | "inference" | "code" | "data"
  | "housing" | "space" | "warehouse" | "post" | "krat";

const TRACK_FAMILY: Record<string, Family> = {
  "linear-regression": "regression",
  "regularized-regression": "regression",
  "polynomial-regression": "regression",
  "kernel-ridge-regression": "regression",
  "support-vector-regression": "regression",
  "logistic-regression": "classification",
  "k-nearest-neighbors": "classification",
  "naive-bayes": "classification",
  "support-vector-machines": "classification",
  "decision-trees": "trees",
  "random-forests": "trees",
  boosting: "trees",
  "k-means": "clustering",
  pca: "dimred",
  "perceptron-to-mlp": "neural",
  backpropagation: "neural",
  "activation-functions": "neural",
  "architecture-design": "neural",
  "initialisation-and-normalisation": "neural",
  "nn-regularisation": "neural",
  "deep-learning-in-practice": "neural",
  // the Language family borrows its blue from regression, far away on the map (docs/deep-learning-plan.md, part 2)
  "text-as-numbers": "regression",
  "recurrent-networks": "regression",
  "attention-and-transformers": "regression",
  "large-language-models": "regression",
  // and the Images family its aqua from clustering
  "convolutional-networks": "clustering",
  // and the Generative models their violet from dimensionality reduction, the closest relative of an autoencoder
  autoencoders: "dimred",
  gans: "dimred",
  diffusion: "dimred",
  "seeing-more": "clustering",
  "networks-on-graphs": "neural",
  "worked-on-my-desk-capstone": "neural",
  "markov-decision-processes": "rl",
  planning: "rl",
  learning: "rl",
  "function-approximation": "rl",
  "building-environments": "rl",
  evaluation: "metrics",
  "programming-and-algorithms": "code",
  databases: "metrics",
  "data-workflow": "data",
  optimisation: "data",
  "model-selection": "theory",
  "search-and-reasoning": "theory",
  "learning-theory": "theory",
  "math-foundations": "fundamentals",
  "statistical-inference": "inference",
  "start-here": "fundamentals",
  revision: "fundamentals",
  "california-housing-capstone": "housing",
  "asteroid-hazard-capstone": "space",
  "warehouse-robot-capstone": "warehouse",
  "message-routing-capstone": "post",
  "lies-of-p-capstone": "krat",
};

/** "/learn/pca/svd" → { slug: "pca", family: "dimred", opener: false } */
export function trackOf(pathname: string) {
  const [, root, slug = "", page] = pathname.split("/");
  return { slug, family: root === "learn" ? TRACK_FAMILY[slug] : undefined, opener: !page };
}

/** The tinted ground that goes behind text of this colour: the computed step when the colour is a
 *  palette token, a mix when it is anything else. */
export function fieldOf(color: string) {
  const m = /^var\(--(?:c-)?([a-z]+)\)$/.exec(color);
  return m && FIELDS.has(m[1]) ? `var(--field-${m[1]})` : `color-mix(in srgb, ${color} 13%, var(--surface))`;
}
const FIELDS = new Set<string>([...Object.values(TRACK_FAMILY), "good", "warn", "bad"]);

/** the family a site-map colour belongs to: "var(--c-rl)" → "rl" */
export const familyOfColor = (color: string) => /^var\(--c-([a-z]+)\)$/.exec(color)?.[1];
