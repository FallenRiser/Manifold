// In which order do the tracks go, and what should you know before each one?
//
// The map shows what exists. This says what leans on what. "Pick your path" prints it, `src/components/ReadingOrder.tsx` draws
// it, and `node scripts/tracks.mjs` keeps it honest: every finished track is in here once, nothing asks for a track that comes
// later in its own route, and where `next` is given, the last page of the track leads there.
export type Need = { href: string; label: string };
export type Step = { href: string; title: string; gives: string; needs?: Need[]; next?: string };
export type Route = { name: string; color: string; lead: string; steps: Step[] };

const L = (path: string) => `/learn/${path}`;
const n = (path: string, label: string): Need => ({ href: L(path), label });

export const ROUTES: Route[] = [
  {
    name: "The main road",
    color: "var(--c-regression)",
    lead: "The models everything else is compared with. Go down in this order if you’re not sure where to start.",
    steps: [
      { href: L("linear-regression"), title: "Linear regression", gives: "A model, a loss and a way downhill, on a line you can see." },
      { href: L("regularized-regression"), title: "Ridge, Lasso & Elastic-net", gives: "How to keep a model from learning the noise.", needs: [n("linear-regression", "Linear regression")] },
      { href: L("polynomial-regression"), title: "Polynomial & basis-function regression", gives: "Curves, with the same machinery as a line.", needs: [n("linear-regression", "Linear regression")] },
      { href: L("logistic-regression"), title: "Logistic regression", gives: "From a number to a yes or no, with an honest percentage.", needs: [n("linear-regression", "Linear regression")] },
      { href: L("k-nearest-neighbors"), title: "k-Nearest Neighbours", gives: "No training at all: ask the most similar rows. Everything about distances lives here." },
      { href: L("naive-bayes"), title: "Naive Bayes", gives: "Count, multiply, decide.", needs: [n("math-foundations/bayes", "Bayes’ rule")] },
      { href: L("support-vector-machines"), title: "Support Vector Machines", gives: "The boundary with the most room, and the kernel trick.", needs: [n("logistic-regression", "Logistic regression"), n("math-foundations/lagrange-multipliers", "Lagrange multipliers")] },
      { href: L("decision-trees"), title: "Decision trees", gives: "Twenty questions, asked in the right order." },
      { href: L("random-forests"), title: "Bagging & random forests", gives: "Many shaky trees make one steady forest.", needs: [n("decision-trees", "Decision trees")] },
      { href: L("boosting"), title: "Boosting", gives: "Each tree repairs what the last one got wrong.", needs: [n("decision-trees", "Decision trees"), n("random-forests", "Random forests")] },
      { href: L("k-means"), title: "k-Means & clustering", gives: "Groups, when nobody gave you labels.", needs: [n("k-nearest-neighbors/similarity-and-distance", "Distances")], next: L("pca") },
      { href: L("pca"), title: "Principal component analysis", gives: "Fewer columns, nearly the same story.", needs: [n("math-foundations/eigenvectors", "Eigenvectors")], next: L("perceptron-to-mlp") },
    ],
  },
  {
    name: "Neural networks, from one unit to a trained one",
    color: "var(--c-neural)",
    lead: "Seven tracks about one object. After these, all the deep learning tracks are open to you.",
    steps: [
      { href: L("perceptron-to-mlp"), title: "Perceptron → multilayer perceptron", gives: "One unit draws a line. Two layers bend it.", needs: [n("logistic-regression", "Logistic regression"), n("math-foundations/matrices", "Matrices")] },
      { href: L("backpropagation"), title: "Backpropagation & training", gives: "Who is to blame for the mistake, weight by weight.", needs: [n("perceptron-to-mlp", "Perceptron → MLP"), n("math-foundations/chain-rule", "The chain rule")] },
      { href: L("activation-functions"), title: "Activation functions", gives: "Which bend, and why it matters for the way back.", needs: [n("backpropagation", "Backpropagation")] },
      { href: L("architecture-design"), title: "Architecture design", gives: "How wide and how deep.", needs: [n("activation-functions", "Activation functions")] },
      { href: L("initialisation-and-normalisation"), title: "Initialisation & normalisation", gives: "A start from which it can learn at all.", needs: [n("backpropagation", "Backpropagation")] },
      { href: L("nn-regularisation"), title: "Regularisation for networks", gives: "Dropout, weight decay, stopping in time.", needs: [n("architecture-design", "Architecture design")], next: L("optimisation") },
      { href: L("optimisation"), title: "Optimisers", gives: "From plain descent to Adam, and to one you design yourself.", needs: [n("backpropagation", "Backpropagation")], next: L("text-as-numbers") },
    ],
  },
  {
    name: "Deep learning: language, pictures and making new things",
    color: "var(--c-dimred)",
    lead: "Every track here refers back to the ones above it. In a hurry, follow the names on the right of each line.",
    steps: [
      { href: L("text-as-numbers"), title: "Text as numbers", gives: "Bag of words, TF-IDF, word vectors.", needs: [n("linear-regression", "Linear regression")], next: L("recurrent-networks") },
      { href: L("recurrent-networks"), title: "Recurrent networks (RNN, LSTM, GRU)", gives: "Read one word at a time and keep notes.", needs: [n("text-as-numbers", "Text as numbers"), n("backpropagation", "Backpropagation")], next: L("attention-and-transformers") },
      { href: L("attention-and-transformers"), title: "Attention & transformers", gives: "Stop summarising, look back.", needs: [n("recurrent-networks", "Recurrent networks")], next: L("convolutional-networks") },
      { href: L("convolutional-networks"), title: "Convolutional networks", gives: "One small window, used everywhere in the picture.", needs: [n("perceptron-to-mlp", "Perceptron → MLP"), n("optimisation", "Optimisers")], next: L("deep-learning-in-practice") },
      { href: L("deep-learning-in-practice"), title: "Deep learning in practice (PyTorch)", gives: "The tools, and what to do when it won’t learn.", needs: [n("optimisation", "Optimisers")], next: L("large-language-models") },
      { href: L("large-language-models"), title: "Large language models", gives: "Guess the next word, then learn to steer it.", needs: [n("attention-and-transformers", "Attention & transformers")], next: L("autoencoders") },
      { href: L("autoencoders"), title: "Autoencoders & VAEs", gives: "Squeeze it, rebuild it, then make a new one.", needs: [n("pca", "PCA"), n("backpropagation", "Backpropagation")], next: L("gans") },
      { href: L("gans"), title: "GANs", gives: "A forger and a detective.", needs: [n("autoencoders", "Autoencoders")], next: L("diffusion") },
      { href: L("diffusion"), title: "Diffusion & flows", gives: "Ruin it slowly, then learn to undo one step.", needs: [n("autoencoders", "Autoencoders"), n("attention-and-transformers", "Attention & transformers")], next: L("seeing-more") },
      { href: L("seeing-more"), title: "Seeing more than a label", gives: "Boxes, outlines, and learning without labels.", needs: [n("convolutional-networks", "Convolutional networks"), n("attention-and-transformers", "Attention & transformers")], next: L("networks-on-graphs") },
      { href: L("networks-on-graphs"), title: "Networks on graphs", gives: "You’re described by your neighbours.", needs: [n("attention-and-transformers", "Attention & transformers"), n("programming-and-algorithms/graphs-and-paths", "Graphs")], next: L("worked-on-my-desk-capstone") },
    ],
  },
  {
    name: "Learning by acting",
    color: "var(--c-rl)",
    lead: "Reinforcement learning is a road of its own. It needs averages and probability, and neural networks only from the fourth track on.",
    steps: [
      { href: L("markov-decision-processes"), title: "MDPs, policies & value functions", gives: "How good is it to be here?", needs: [n("math-foundations/expectation-and-variance", "Expectation")] },
      { href: L("planning"), title: "Planning", gives: "The best way, when you know the rules.", needs: [n("markov-decision-processes", "MDPs")] },
      { href: L("learning"), title: "Learning from experience", gives: "The best way, when you don’t.", needs: [n("planning", "Planning")] },
      { href: L("function-approximation"), title: "Function approximation", gives: "Too many places for a table.", needs: [n("learning", "Learning"), n("perceptron-to-mlp", "Perceptron → MLP")] },
      { href: L("building-environments"), title: "Building environments", gives: "Three worlds to act in, from the first line of code.", needs: [n("function-approximation", "Function approximation")] },
    ],
  },
  {
    name: "Judging a model",
    color: "var(--c-metrics)",
    lead: "Read these beside the main road. They belong to every model, so the other tracks send you here instead of repeating them.",
    steps: [
      { href: L("data-workflow"), title: "The data workflow", gives: "What to do before the first model, and after it.", needs: [n("linear-regression", "Linear regression")] },
      { href: L("evaluation"), title: "Evaluation & metrics", gives: "Precision, ROC, calibration, costs, RMSE, R².", needs: [n("logistic-regression", "Logistic regression")] },
      { href: L("model-selection"), title: "Model selection", gives: "Choosing without fooling yourself.", needs: [n("evaluation", "Evaluation")] },
      { href: L("learning-theory"), title: "Learning theory", gives: "Why learning from examples works at all.", needs: [n("model-selection", "Model selection"), n("math-foundations/hoeffding", "Hoeffding’s inequality")] },
    ],
  },
  {
    name: "Kernels, the side road",
    color: "var(--c-regression)",
    lead: "Regression with the kernel trick. Worth it when your table is small and the curve is strange.",
    steps: [
      { href: L("kernel-ridge-regression"), title: "Kernel ridge regression", gives: "A curve made of similarities.", needs: [n("regularized-regression", "Ridge"), n("polynomial-regression", "Polynomial regression")] },
      { href: L("support-vector-regression"), title: "Support vector regression", gives: "Small misses are free.", needs: [n("kernel-ridge-regression", "Kernel ridge")], next: L("logistic-regression") },
    ],
  },
  {
    name: "Maths and computing",
    color: "var(--c-fundamentals)",
    lead: "You don’t need all of it first. Come here when a page asks for something you haven’t got yet, or read it from top to bottom if you’re preparing for a test.",
    steps: [
      { href: L("math-foundations"), title: "Math foundations", gives: "Linear algebra, calculus, probability, information." },
      { href: L("statistical-inference"), title: "Statistical inference", gives: "How sure can you be, from a sample?", needs: [n("math-foundations/lln-and-clt", "The central limit theorem")] },
      { href: L("programming-and-algorithms"), title: "Programming & algorithms", gives: "Reading Python, data structures, sorting, graphs." },
      { href: L("databases"), title: "Databases", gives: "Tables, SQL, normal forms, indexes.", needs: [n("programming-and-algorithms/binary-search-trees", "Search trees")] },
      { href: L("search-and-reasoning"), title: "Search & reasoning", gives: "Finding a way, logic, and reasoning when you’re not sure.", needs: [n("programming-and-algorithms/graphs-and-paths", "Graphs"), n("math-foundations/bayes", "Bayes’ rule")] },
    ],
  },
];

/** projects: after which track does each one make sense? */
export const PROJECTS: Step[] = [
  { href: L("california-housing-capstone"), title: "California housing", gives: "", needs: [n("regularized-regression", "Ridge & Lasso")] },
  { href: L("message-routing-capstone"), title: "Message routing", gives: "", needs: [n("naive-bayes", "Naive Bayes"), n("support-vector-machines", "SVMs")] },
  { href: L("asteroid-hazard-capstone"), title: "Asteroid hazard", gives: "", needs: [n("boosting", "Boosting"), n("evaluation", "Evaluation")] },
  { href: L("warehouse-robot-capstone"), title: "Warehouse robot", gives: "", needs: [n("learning", "Learning from experience")] },
  { href: L("worked-on-my-desk-capstone"), title: "It worked on my desk", gives: "", needs: [n("convolutional-networks", "Convolutional networks"), n("evaluation", "Evaluation")] },
];
