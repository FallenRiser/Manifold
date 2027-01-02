import { CAP_TOTAL } from "./housingCapstoneTrack";
import { NEO_TOTAL } from "./neoCapstoneTrack";
import { RL_CAP_TOTAL } from "./rlCapstoneTrack";
import { ROUTING_TOTAL } from "./routingCapstoneTrack";
import { DESK_TOTAL } from "./deskCapstoneTrack";

// `partial` = the track is live but its outline is not fully built yet, or it's only a page of another track; /map
// must say so rather than present it like a finished track (PROJECT.md §10.5).
export type Track = { title: string; href?: string; partial?: boolean };
export type Group = { name: string; color: string; blurb: string; tracks: Track[] };

// Capstones are the applied, end-to-end projects — each with its own identity and
// accent, showcased on the landing page and the map rather than buried as a track.
export type Capstone = {
  title: string;
  href: string;
  color: string;
  kind: string;
  pages: number;
  blurb: string;
  /** The headline result, kept in pieces so the card can typeset it rather than print a string.
   *  `from` is the honest starting point (a baseline, not zero); `note` is the ceiling if there
   *  is one worth naming. */
  metric: string;
  from: string;
  to: string;
  note?: string;
};

export const CAPSTONES: Capstone[] = [
  {
    title: "California housing",
    href: "/learn/california-housing-capstone",
    color: "var(--c-housing)",
    kind: "Regression",
    pages: CAP_TOTAL,
    blurb:
      "16,512 census blocks, worked the way a senior does: frame, clean, baseline — then three diagnostic-driven upgrades to a stacked ensemble.",
    metric: "test R²",
    from: "0.653",
    to: "0.858",
  },
  {
    title: "Asteroid hazard",
    href: "/learn/asteroid-hazard-capstone",
    color: "var(--c-space)",
    kind: "Classification",
    pages: NEO_TOTAL,
    blurb:
      "90,836 asteroid flybys and NASA's hazard flag, taught for transfer: a test that can't flatter you, a climb that stops, and the question that gets it moving again.",
    metric: "false alarms, same catch",
    from: "1,620",
    to: "846",
  },
  {
    title: "Warehouse robot",
    href: "/learn/warehouse-robot-capstone",
    color: "var(--c-warehouse)",
    kind: "Reinforcement learning",
    pages: RL_CAP_TOTAL,
    blurb:
      "An 80-state delivery floor, solved end to end with tabular RL: design the state until it's solvable, then tune exploration until it's reliable.",
    metric: "mean return",
    from: "−816",
    to: "21.2",
    note: "matches the oracle",
  },
  {
    title: "Message routing",
    href: "/learn/message-routing-capstone",
    color: "var(--c-post)",
    kind: "Text classification",
    pages: ROUTING_TOTAL,
    blurb:
      "18,846 Usenet posts, scored on the job a router really does: next month's new threads. Then the system around the model: a lookup, a threshold and a person.",
    metric: "new threads routed right",
    from: "0.824",
    to: "0.881",
  },
  {
    title: "It worked on my desk",
    href: "/learn/worked-on-my-desk-capstone",
    color: "var(--c-neural)",
    kind: "Neural networks",
    pages: DESK_TOTAL,
    blurb:
      "A digit reader that scores 93% on the desk and fails on its first day at the post office. Find out why it wasn't the network, with your own handwriting.",
    metric: "fresh digits read right",
    from: "20%",
    to: "98%",
  },
];

export const TIERS = [
  { n: "0", name: "Math Foundations", blurb: "the prerequisites, only when you need them" },
  { n: "1", name: "Intuition", blurb: "see it work — everyone starts here" },
  { n: "2", name: "Practitioner", blurb: "use it well: code, tuning, workflow" },
  { n: "3", name: "Theory", blurb: "why it's guaranteed to work" },
];

export const FAMILIES: Group[] = [
  {
    name: "Regression",
    color: "var(--c-regression)",
    blurb: "Predict a number. The gentlest on-ramp to all of ML.",
    tracks: [
      { title: "Linear regression", href: "/learn/linear-regression" },
      { title: "Ridge, Lasso & Elastic-net", href: "/learn/regularized-regression" },
      { title: "Polynomial & basis-function regression", href: "/learn/polynomial-regression" },
      { title: "Kernel ridge regression", href: "/learn/kernel-ridge-regression" },
      { title: "Support vector regression", href: "/learn/support-vector-regression" },
    ],
  },
  {
    name: "Classification",
    color: "var(--c-classification)",
    blurb: "Predict a category, and learn where the boundary goes.",
    tracks: [
      { title: "Logistic regression", href: "/learn/logistic-regression" },
      { title: "k-Nearest Neighbours", href: "/learn/k-nearest-neighbors" },
      { title: "Naive Bayes", href: "/learn/naive-bayes" },
      { title: "Support Vector Machines", href: "/learn/support-vector-machines" },
      { title: "Kernel methods" },
      { title: "Perceptron & online classifiers" },
      { title: "Multi-class strategies" },
    ],
  },
  {
    name: "Trees & ensembles",
    color: "var(--c-trees)",
    blurb: "Interpretable splits, then the power of combining many.",
    tracks: [
      { title: "Decision trees", href: "/learn/decision-trees" },
      { title: "Bagging & random forests", href: "/learn/random-forests" },
      { title: "Boosting (AdaBoost, gradient boosting)", href: "/learn/boosting" },
      { title: "Stacking & blending" },
    ],
  },
  {
    name: "Clustering",
    color: "var(--c-clustering)",
    blurb: "Unsupervised learning — find structure when there are no labels at all.",
    tracks: [
      { title: "k-Means (& k-Means++)", href: "/learn/k-means" },
      { title: "Hierarchical clustering", href: "/learn/k-means/hierarchical-clustering", partial: true },
      { title: "DBSCAN & density-based" },
      { title: "Gaussian mixtures & EM" },
    ],
  },
  {
    name: "Dimensionality reduction",
    color: "var(--c-dimred)",
    blurb: "Squeeze many features into a few you can see.",
    tracks: [
      { title: "Principal component analysis", href: "/learn/pca" },
      { title: "Kernel PCA" },
      { title: "Manifold learning (Isomap, LLE)" },
      { title: "t-SNE & UMAP" },
      { title: "Random projections (Johnson–Lindenstrauss)" },
    ],
  },
  {
    name: "Neural networks",
    color: "var(--c-neural)",
    blurb: "Stack simple units into something that learns features.",
    tracks: [
      { title: "Perceptron → multilayer perceptron", href: "/learn/perceptron-to-mlp" },
      { title: "Backpropagation & training", href: "/learn/backpropagation" },
      { title: "Activation functions — choosing & designing", href: "/learn/activation-functions" },
      { title: "Architecture design — depth, width & what to apply when", href: "/learn/architecture-design" },
      { title: "Initialisation & normalisation", href: "/learn/initialisation-and-normalisation" },
      { title: "Regularisation (dropout, weight decay)", href: "/learn/nn-regularisation" },
      { title: "Deep learning in practice (PyTorch)", href: "/learn/deep-learning-in-practice" },
      { title: "Networks on graphs", href: "/learn/networks-on-graphs" },
    ],
  },
  {
    name: "Language & sequences",
    color: "var(--c-regression)",
    blurb: "Text into numbers, networks that remember, and models that look back.",
    tracks: [
      { title: "Text as numbers: bag of words to word vectors", href: "/learn/text-as-numbers" },
      { title: "Recurrent networks (RNN, LSTM, GRU)", href: "/learn/recurrent-networks" },
      { title: "Attention & transformers", href: "/learn/attention-and-transformers" },
      { title: "Large language models", href: "/learn/large-language-models" },
    ],
  },
  {
    name: "Images",
    color: "var(--c-clustering)",
    blurb: "Small windows that slide, and networks that say what's in a picture and where.",
    tracks: [
      { title: "Convolutional networks", href: "/learn/convolutional-networks" },
      { title: "Seeing more than a label (detection, segmentation, CLIP)", href: "/learn/seeing-more" },
    ],
  },
  {
    name: "Generative models",
    color: "var(--c-dimred)",
    blurb: "Networks that make something new: digits, pictures, voices nobody has ever recorded.",
    tracks: [
      { title: "Autoencoders & VAEs", href: "/learn/autoencoders" },
      { title: "GANs", href: "/learn/gans" },
      { title: "Diffusion & flows", href: "/learn/diffusion" },
    ],
  },
  {
    name: "Reinforcement learning",
    color: "var(--c-rl)",
    blurb: "Learn by acting, from reward instead of labels.",
    tracks: [
      { title: "MDPs, policies & value functions", href: "/learn/markov-decision-processes" },
      { title: "Planning (value & policy iteration)", href: "/learn/planning" },
      { title: "Learning (TD, Q-learning, SARSA)", href: "/learn/learning" },
      { title: "Function approximation", href: "/learn/function-approximation" },
      { title: "Building environments from scratch", href: "/learn/building-environments", partial: true },
      { title: "Policy gradients, actor–critic & PPO" },
      { title: "Model-based RL & search (Dyna, MCTS)" },
      { title: "Policy search without gradients (neuroevolution)" },
    ],
  },
];

export const PILLARS: Group[] = [
  {
    name: "The data workflow",
    color: "var(--c-data)",
    blurb: "Given raw data, what do you actually do — step by step? (See the capstones above for the whole arc, end to end.)",
    tracks: [
      { title: "Framing the problem", href: "/learn/data-workflow" },
      { title: "Exploratory data analysis", href: "/learn/data-workflow/eda-with-a-purpose" },
      { title: "Data quality & leakage", href: "/learn/data-workflow/the-many-faces-of-leakage" },
      { title: "Preparing features", href: "/learn/data-workflow/preprocessing-is-modelling" },
      { title: "Baselines & error analysis", href: "/learn/data-workflow/error-analysis" },
      { title: "Drift, monitoring & feedback loops", href: "/learn/data-workflow/drift-and-monitoring" },
    ],
  },
  {
    name: "Evaluation & metrics",
    color: "var(--c-metrics)",
    blurb: "How do you know it's any good — and which metric matters?",
    tracks: [
      { title: "Confusion matrix & the threshold", href: "/learn/evaluation" },
      { title: "Accuracy, precision, recall, F1", href: "/learn/evaluation/precision-recall-and-f1" },
      { title: "ROC/AUC & precision–recall", href: "/learn/evaluation/roc-auc-and-pr-curves" },
      { title: "Calibration & cost-sensitive thresholds", href: "/learn/evaluation/calibration" },
      { title: "Regression metrics & cross-validation", href: "/learn/evaluation/the-guess-each-error-wants" },
    ],
  },
  {
    name: "Model selection",
    color: "var(--c-theory)",
    blurb: "Capacity, overfitting, and choosing among models.",
    tracks: [
      { title: "Estimation vs approximation error", href: "/learn/model-selection/approximation-vs-estimation" },
      { title: "ERM & structural risk minimisation", href: "/learn/model-selection/structural-risk-minimization" },
      { title: "Cross-validation", href: "/learn/model-selection/cross-validation" },
      { title: "Regularisation as capacity control", href: "/learn/model-selection/regularization-as-capacity" },
    ],
  },
];

export const FOUNDATIONS: Group[] = [
  {
    name: "Math foundations",
    color: "var(--c-fundamentals)",
    blurb: "Tier 0 — the maths under everything, built from scratch and linked when needed.",
    tracks: [
      { title: "Linear algebra", href: "/learn/math-foundations/vectors" },
      { title: "Calculus & convex optimisation", href: "/learn/math-foundations/functions-and-growth" },
      { title: "Probability", href: "/learn/math-foundations/counting" },
      { title: "Concentration inequalities", href: "/learn/math-foundations/markov-chebyshev" },
      { title: "Information theory", href: "/learn/math-foundations/entropy" },
    ],
  },
  {
    name: "Statistical inference",
    color: "var(--c-inference)",
    blurb: "Is the number real? Intervals and tests, for the scores your models report.",
    tracks: [
      { title: "Sample and population", href: "/learn/statistical-inference" },
      { title: "Normal, chi-squared & t", href: "/learn/statistical-inference/the-standard-normal" },
      { title: "Confidence intervals", href: "/learn/statistical-inference/what-95-means" },
      { title: "Hypothesis tests", href: "/learn/statistical-inference/the-logic-of-a-test" },
      { title: "Inference for model evaluation", href: "/learn/statistical-inference/two-models-one-test-set" },
    ],
  },
  {
    name: "Programming & algorithms",
    color: "var(--c-code)",
    blurb: "Read any code by hand, know what it costs, and know the structures underneath.",
    tracks: [
      { title: "Reading Python", href: "/learn/programming-and-algorithms" },
      { title: "Stacks, queues, trees & hash tables", href: "/learn/programming-and-algorithms/stacks" },
      { title: "Searching & sorting", href: "/learn/programming-and-algorithms/linear-and-binary-search" },
      { title: "Graphs", href: "/learn/programming-and-algorithms/graphs-and-paths" },
    ],
  },
  {
    name: "Databases",
    color: "var(--c-metrics)",
    blurb: "Where your data lives before it's a table in memory, and how to ask for it.",
    tracks: [
      { title: "Designing the tables", href: "/learn/databases" },
      { title: "Relational algebra & SQL", href: "/learn/databases/relational-algebra" },
      { title: "Normal forms", href: "/learn/databases/functional-dependencies" },
      { title: "Storage & indexes", href: "/learn/databases/file-organisation" },
      { title: "Preparing data & warehouses", href: "/learn/databases/types-and-scaling" },
    ],
  },
  {
    name: "Search & reasoning",
    color: "var(--c-theory)",
    blurb: "Find the way out of a maze, beat an opponent, and draw conclusions you can defend.",
    tracks: [
      { title: "Finding a way", href: "/learn/search-and-reasoning" },
      { title: "Playing against someone", href: "/learn/search-and-reasoning/minimax" },
      { title: "Logic", href: "/learn/search-and-reasoning/propositional-logic" },
      { title: "Reasoning when you're not sure", href: "/learn/search-and-reasoning/bayesian-networks" },
    ],
  },
  {
    name: "Learning theory",
    color: "var(--c-theory)",
    blurb: "Tier 3 — the guarantees behind why learning works.",
    tracks: [
      { title: "Generalisation: the central question", href: "/learn/learning-theory" },
      { title: "The PAC framework", href: "/learn/learning-theory/pac-learnability" },
      { title: "Rademacher complexity & VC-dimension", href: "/learn/learning-theory/vc-dimension" },
      { title: "Margin theory", href: "/learn/learning-theory/margins" },
      { title: "Algorithmic stability", href: "/learn/learning-theory/algorithmic-stability" },
    ],
  },
  {
    name: "Optimisation",
    color: "var(--c-data)",
    blurb: "The engine under almost every model you'll train.",
    tracks: [
      { title: "The slope and the step", href: "/learn/optimisation" },
      { title: "Fading and exploding gradients", href: "/learn/optimisation/fading-gradients" },
      { title: "Momentum, AdaGrad, RMSProp & Adam", href: "/learn/optimisation/momentum" },
      { title: "Choosing an optimiser", href: "/learn/optimisation/a-fair-race" },
      { title: "Designing your own", href: "/learn/optimisation/start-from-the-fault" },
    ],
  },
  {
    name: "Revision",
    color: "var(--c-fundamentals)",
    blurb: "One route through seven subjects, two full papers against the clock, and a page to reread for each.",
    tracks: [
      { title: "The study route", href: "/learn/revision" },
      { title: "Two timed papers", href: "/learn/revision/paper-one" },
      { title: "Seven one-page summaries", href: "/learn/revision/probability-and-statistics" },
    ],
  },
];
