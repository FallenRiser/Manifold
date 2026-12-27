"""The syllabus, broken into skills, and the page that teaches each one. Data only: exam_audit.py checks and prints it.

This file decides what gets built. It was written from the syllabus text and the standard textbook treatment of
each phrase. Past papers play no part here: they are used afterwards, to test whether the teaching goes deep enough.

A page is finished when every skill on its line is taught, worked through once, and practised.
"""

# id | title | what you can do after it. Listed in the order they should be studied.
PAGES = {"P": """
PR1|Counting: orders and choices|multiply independent choices; permutations, with repeats and in a circle; combinations; choose the formula from "does order matter, can items repeat"
PR2|Counting: shares, subsets and overlaps|share identical items, with minimums; count subsets under a condition; inclusion and exclusion; derangements
PR3|Events and conditional probability|sample spaces and the three axioms; unions and complements; conditional probability and the chain rule; independent, pairwise independent and mutually exclusive, and how they differ
PR4|Bayes and total probability|split a probability into cases; turn a conditional round; update on several pieces of evidence; decide from a posterior
PR5|Random variables and their mass function|tell a variable from an event; find the constant that makes a table or formula add to 1; probability of a range; build the staircase CDF and read it back; mass function of a function of X; mode and median of a table
PR6|Expectation and first-step thinking|mean of X and of g(X); linearity, even for dependent variables; count with indicator variables; expected waiting time by conditioning on the first step; tail-sum formula
PR7|Uniform, Bernoulli and binomial|mean and variance of each, derived; recognise a binomial and when it isn't one; at least, at most, exactly; most likely value; draws with and without replacement; the geometric wait
PR8|Poisson|recognise a rate; mean equals variance; rescale the interval; add two Poissons; split one; stand in for a binomial; ratio of neighbouring terms and the mode
PR9|Density: probability as area|find the constant; probability as an integral; density from a CDF and back; mean, variance, median and mode of a density; density of Y = g(X); why one point has probability zero
PR10|Uniform and exponential|mean, variance and CDF of each; memorylessness; rate against mean; smallest of several exponentials; exponential gaps and Poisson counts; round or cap one; simulate from a uniform
PR11|Two variables at once|joint table and joint density; marginals; conditional mass function and conditional density; find the region of integration; test independence, including by the shape of the region
PR12|Conditional expectation and variance|E[Y given X = x] from a table and a density; E[Y given X] as a variable; what is known comes out; the total expectation rule; the total variance rule; a random number of random things
PR13|Variance, covariance and correlation|var(aX + b); covariance from a joint table; variance of a sum and a difference; correlation, its range and what scaling does; uncorrelated against independent; sums of normals; variance of a product
PR14|Sums and the central limit theorem|mean and variance of a sum and an average; what the theorem says and what it needs; approximate a binomial or Poisson sum; continuity correction; sample size for a given accuracy
ST1|Describing a sample|mean, median, mode; variance and standard deviation; quartiles; what one outlier does; update a mean
ST2|The CDF|the rules a CDF obeys; staircases and curves; quantiles; critical values
ST3|The standard normal|standardise; read the table both ways; the 68, 95, 99.7 rule
ST4|Estimators and bias|bias and consistency; why the sample variance divides by n - 1; standard error
ST5|Chi-squared|a sum of squared normals; mean, variance, degrees of freedom; an interval for a variance
ST6|Student's t|where t comes from; degrees of freedom; t against the normal
ST7|What 95% means|build a confidence interval; say what it does and doesn't claim; sample size for a width
ST8|t-intervals|interval for a mean with unknown spread
ST9|The logic of a test|null and alternative; p-value; one side or two; the two kinds of error; intervals as tests
ST10|z-tests|one proportion, one mean, two proportions
ST11|t-tests|one sample, two samples (pooled and Welch), pairs
ST12|Chi-squared tests|goodness of fit; independence in a table; degrees of freedom
""", "L": """
LA1|Vector spaces and subspaces|the subspace test; span; common subspaces of matrices and polynomials; intersections, sums and unions; lines, planes and their equations
LA2|Independence, basis and dimension|test a set for dependence; reduce a spanning set to a basis; coordinates in a basis; dimension arguments (too many vectors, too few)
LA3|Matrix algebra|products as rows, columns and sums of outer products; transpose, trace and inverse rules; 2 by 2 inverse; symmetric, skew, triangular, nilpotent; what doesn't commute
LA4|Gaussian elimination|row operations; echelon and reduced form; pivots and free variables; inverse by elimination; count the arithmetic
LA5|When Ax = b has a solution|none, one or infinitely many; the rank condition; tall and wide systems; systems with a parameter; every solution as one solution plus the null space; Cramer's rule
LA6|LU decomposition|read L off the multipliers; solve by two substitutions; when it exists; row swaps and PA = LU; determinant from the pivots; the cost saved
LA7|Determinants|expand; use row operations; product, transpose, inverse and scaling rules; volume; adjugate; block and special forms
LA8|Rank, nullity and the four subspaces|rank plus nullity; bases of the row, column and null spaces; rank of products, sums and AᵀA; rank-one matrices; what each space is perpendicular to
LA9|Eigenvalues by hand|the characteristic equation; trace and determinant shortcuts; eigenvectors; eigenvalues of powers, inverses, shifts and polynomials of A; triangular, rank-one and row-sum patterns; real or complex
LA10|Diagonalising a matrix|build PDP⁻¹; when it fails (repeated eigenvalues); high powers; the spectral theorem for symmetric matrices; similar matrices; what an equation in A forces on its eigenvalues
LA11|Orthogonal matrices and rotations|orthonormal columns; lengths and angles kept; determinant and eigenvalues; rotations and reflections; Gram-Schmidt and QR
LA12|Projections and idempotent matrices|project on a line, a plane and a column space; P² = P and symmetry; eigenvalues, rank and trace; I - P; distance to a plane; least squares as a projection; the centring matrix
LA13|Quadratic forms|write one as xᵀAx with A symmetric; positive, negative, semi and indefinite; tests by eigenvalues, minors and pivots; largest and smallest value on the unit circle; complete the square
LA14|Partitioned matrices|multiply in blocks; inverse and determinant of block triangular matrices; the Schur complement; rank by blocks
LA15|Singular values by hand|from AᵀA to U, Σ, V; singular values against eigenvalues; rank, norm and rank-one sums; best low-rank approximation; condition number; the pseudo-inverse
""", "C": """
CA7|Integrals you need for probability|powers, exponentials and logs; substitution; integration by parts; improper integrals; even and odd shortcuts; area between curves; a double integral over a region
CA1|Functions: shape, inverse and growth|domain and range; even, odd and periodic; one to one and inverses; composition; shift and stretch; polynomial against exponential against log; absolute value and floor
CA2|Limits|limit laws; factor and rationalise; one-sided limits; limits at infinity; the standard limits (sine, exponential, log); L'Hôpital and when it's allowed; 1 to the infinity; squeeze
CA3|Continuity and differentiability|kinds of break; choose constants to join pieces; differentiable implies continuous, not the reverse; corners and cusps; product, quotient and chain rules; intermediate value, Rolle and mean value theorems
CA4|Series and Taylor expansion|geometric sums; the expansions of exponential, sine, cosine, log and geometric; combine and substitute them; coefficients give derivatives; error of a cut-off; limits by expansion; where it converges
CA5|Maxima and minima|critical points, including where the derivative fails; first, second and higher derivative tests; inflection; rising and falling; count roots from the shape
CA6|Optimising over an interval|closed, open and half-open intervals; global against local; convex and concave, and what they guarantee; turn a word problem into one variable; Newton and gradient steps in one variable
""", "D": """
ALG1|Python names and mutable values|names and objects; mutable against immutable; is and ==; aliasing and copies; lists of lists; default arguments; trace on paper
ALG23|Operators and truth|precedence; / // % with negatives; and, or and not as values; chained comparison; bits
ALG24|Strings and slices|indexing and slicing with any step; immutability; methods; ordering; formatting
ALG2|Lists, sets and dictionaries|methods and what they return; costs; membership; counting; tracing with a table
ALG25|Loops, comprehensions and generators|break, continue, else; comprehensions with conditions; lazy generators; zip, enumerate, sorted with a key
ALG26|Arguments and errors|positional, keyword, * and **; return; try, except, else and finally
ALG3|Scope and closures|local, enclosing, global, built-in; nonlocal; late binding
ALG27|Classes and objects|instances and class attributes; self; inheritance; special methods
ALG4|Reading recursion|trace; count calls; find what it returns
ALG5|Growth rates and recurrences|big O, Theta, Omega; loops; the master theorem; recursion trees; subtract-one recurrences
ALG6|Stacks|push and pop; possible output orders; brackets; postfix; next greater item
ALG7|Queues and deques|circular buffers; deques; queues from stacks and stacks from queues
ALG8|Linked lists|insert and delete; reverse; doubly linked and circular; two pointers; costs
ALG9|Binary trees|height, leaves and nodes; full, complete and perfect; counting shapes; array form
ALG10|Tree traversals|in, pre, post and level order; rebuild from two; expression trees
ALG21|Binary search trees|search, insert, delete; valid search paths; shape from the insertion order
ALG22|Heaps|priority queues; array form; insert and remove; build in linear time; heapsort
ALG11|Hash tables|chaining; linear, quadratic and double probing; load factor and expected probes
ALG12|Linear and binary search|trace; count comparisons; first position; what order buys
ALG13|Selection, bubble and insertion sort|state after k passes; count swaps and comparisons; stability; best and worst case
ALG14|Merge sort|merge; levels; cost; count inversions; merge many lists
ALG15|Quicksort|partition; best, worst and average; recurrences; pivot choice; quickselect
ALG16|Graphs and paths|degrees; connected and acyclic; matrix and lists; walks from powers; bipartite; edge limits
ALG28|Trails that use every edge|Euler trails and circuits; the degree rule; Hamilton paths, by contrast
ALG17|Breadth-first search|order; levels and unweighted distance; valid orders; cost
ALG18|Depth-first search|order; discovery and finish times; kinds of edge; cycles
ALG29|Bridges and strong pieces|bridges and cut nodes; strongly connected pieces
ALG19|Topological order|both methods; count the orders; longest chain
ALG20|Shortest paths with weights|Dijkstra by hand; Bellman-Ford; negative edges; costs
ALG30|All pairs at once|Floyd-Warshall by hand; negative cycles; reading the table
""", "B": """
DB1|Entities and relationships|entities, attributes (key, multivalued, derived, composite); relationships and their degree; one-to-many and its variants; participation; weak entities; specialisation
DB2|From ER diagram to tables|table for each construct; where the foreign key goes; merge tables when participation is total; fewest tables; multivalued attributes and weak entities
DB3|Keys, foreign keys and NULL|super, candidate, primary and foreign keys; entity and referential integrity; CHECK, UNIQUE, NOT NULL; what an insert, delete or update can break; ON DELETE actions
DB4|Relational algebra: select, project, join|select, project, rename; cross product; theta, natural and outer joins; sizes of results; duplicates; equivalent expressions
DB5|Relational algebra: sets and division|union, difference, intersection; compatibility; division, and building it from the basics; "for all" and "at most one" queries; grouping
DB6|Tuple calculus|read and write a query; there exists and for all; safe expressions; free and bound variables; from algebra to calculus and back
DB7|SQL: one table|SELECT, WHERE, DISTINCT, ORDER BY, LIMIT; LIKE, IN, BETWEEN; three-valued logic with NULL; aggregates and NULL; the order the clauses run in; create, insert, update, delete
DB8|SQL: joins and groups|inner, left, right, full and self joins; GROUP BY and HAVING; count rows, values and distinct values; row counts from duplicates and NULL
DB9|SQL: nested and correlated queries|IN, EXISTS, ANY, ALL; NOT IN with NULL; correlated subqueries; tables in FROM, WITH and views; UNION and UNION ALL; "for all" by double negation
DB10|Functional dependencies|test one on data; the inference rules; closure of attributes; does a set imply it; equivalent sets; minimal cover
DB11|Finding every key|use the closure; attributes that must be in every key; all candidate keys; count superkeys; prime attributes
DB12|Normal forms|first, second, third and Boyce-Codd; the highest form a table is in; the anomalies each removes; fourth, in outline
DB13|Splitting tables safely|lossless join test, for two tables and by the table method; dependencies kept or lost; Boyce-Codd decomposition; third normal form synthesis
DB14|How files are stored|blocks and records; spanned or not; heap, sorted and hashed files; block reads for search, insert and scan
DB15|Indexes|dense and sparse; primary, clustering and secondary; several levels; entries and blocks needed; hash against ordered; which index helps which query
DB16|B+ trees|order from the block size; fewest and most keys; height; search, range search, insert and split, delete and merge; B-tree against B+ tree
DB17|Data types and normalising values|nominal, ordinal, interval and ratio; SQL types; min-max, z-score and decimal scaling, forwards and backwards; which survive an outlier
DB18|Discretising, sampling and compressing|equal width and equal depth bins; smoothing; entropy splits; random, stratified, cluster and systematic samples; run-length, dictionary and Huffman codes; lossy against lossless; reduction by components
DB19|Warehouse schemas and measures|facts and dimensions; star, snowflake and constellation; warehouse against transactional; distributive, algebraic and holistic measures; which can be built from parts; additive or not
DB20|Cubes and concept hierarchies|roll-up, drill-down, slice, dice, pivot; hierarchies by schema and by value; count cuboids and cells; CUBE, ROLLUP and GROUPING SETS; what to precompute
""", "M": """
ML1|A line by hand|slope and intercept by least squares; through the origin; residuals and what they add to; R squared; the line goes through the means; regression or classification?
ML2|Several features and ridge, by hand|the normal equation; when it has no single answer; the hat matrix; ridge by hand; what the penalty does to size, bias and variance
ML3|Logistic regression by hand|odds and log odds; probability from the weights; the boundary; log loss; one gradient step; what a coefficient means; several classes
ML4|k-nearest neighbours by hand|the three usual distances; votes and weighted votes; choose k; scaling changes the answer; boundary of one neighbour; regression by neighbours; cost and dimension
ML5|Naive Bayes by hand|scores from a table; smoothing; count parameters with and without the assumption; Gaussian version; when the shape of the boundary is linear; missing values
ML6|Linear discriminants|between and within scatter; Fisher's direction; the shared-covariance model and its boundary; the threshold; how many directions; against logistic regression and principal components
ML7|Support vector machines by hand|margin and its width; find the widest by geometry; support vectors; dual weights; slack, C and hinge loss; kernels as inner products; what happens when a point moves
ML8|Decision trees by hand|entropy, Gini and error; information gain and gain ratio; numeric splits; count splits; depth and overfitting; pruning; regression trees
ML9|Networks by hand|perceptron updates; logic gates; count weights and biases; forward pass; one backward pass; activation functions and their slopes; softmax with cross-entropy; what depth adds
ML10|Bias, variance and cross-validation by hand|split an error into its parts; read a learning curve; count fits in k-fold, leave-one-out and nested schemes; leave-one-out by shortcut; stratify; leakage
ML11|Metrics by hand|the four counts; accuracy, precision, recall, specificity and F1; move the threshold; ROC points and area as a ranking; macro and micro; regression errors
ML12|k-means and k-medoids by hand|assign and update; the objective; it never rises, and why it stops; effect of the start; number of steps and cost; medoids and swap cost; when each fails
ML13|Hierarchical clustering|bottom-up merges; single, complete, average, centroid and Ward linkage; draw and cut a dendrogram; chaining; top-down splitting; single linkage and the shortest tree; cost
ML14|Principal components by hand|centre and build the covariance; components of a 2 by 2; scores; variance explained; reconstruct and the error left; scaling; links to singular values
""", "A": """
AI1|States and uninformed search|states, actions, goals; tree against graph search; breadth-first and depth-first; complete, optimal, time and memory; count nodes; when the goal is tested
AI2|Uniform cost and iterative deepening|order by path cost; when it matches breadth-first; depth limits; iterative deepening and its total work; from both ends
AI3|Greedy search and A*|greedy best-first; f = g + h step by step; ties; reopen a node; iterative deepening A*; hill climbing, in outline
AI4|Heuristics you can trust|admissible and consistent; one implies the other; combine, scale and compare them; build one by relaxing the rules; what breaks optimality
AI5|Minimax|values up a game tree; best move; more than two players; chance nodes; depth cut-offs and evaluation
AI6|Alpha-beta pruning|the window; which leaves are skipped; order of moves and best case; the value never changes
AI7|Propositional logic|truth tables; implication, converse, contrapositive; equivalences; tautology, satisfiable, contradiction; count models; if, only if, unless
AI8|Models and entailment|what follows from a knowledge base; validity against satisfiability; sound and complete; the inference rules; inference by checking models
AI9|Normal forms and resolution|convert to CNF and DNF; the resolution step; prove by refutation; Horn clauses; forward and backward chaining
AI10|From sentences to predicate logic|predicates, functions, constants; all with implies, some with and; only, none, exactly one, at most one
AI11|Quantifiers|order of quantifiers; negate them; which move across and, or; scope and renaming; true or false in a small world; unification and Skolem constants
AI12|Bayesian networks|factorise the joint; count parameters; joint, marginal and posterior from the tables; effect of the order of variables
AI13|Reading independence from a graph|chain, fork and collider; blocked paths; conditioning opens a collider and its descendants; Markov blanket; same independences, different arrows
AI14|Variable elimination|factors; multiply and sum out; the order and the largest table; drop what doesn't matter; evidence; cost on a tree
AI15|Inference by sampling|prior sampling; rejection and how much is wasted; likelihood weighting; Gibbs; estimate and its error; which are consistent
"""}

# Syllabus phrase | explained today without practice (routes, or -) | pages that teach and practise it, in order.
SYL = {"P": """
Counting: permutations and combinations|-|PR1, PR2
Probability axioms, sample space, events|-|PR3
Independent and mutually exclusive events|-|PR3
Marginal, conditional and joint probability|-|PR3, PR11
Bayes theorem|-|PR4
Conditional expectation and variance|-|PR12
Mean, median, mode, standard deviation|math-foundations/expectation-and-variance|ST1, PR6
Correlation and covariance|math-foundations/independence|PR13
Random variables, mass functions|math-foundations/random-variables|PR5
Uniform (discrete), Bernoulli, binomial|math-foundations/distributions|PR7
Continuous random variables, density functions|math-foundations/random-variables|CA7, PR9
Uniform, exponential|math-foundations/distributions|PR10
Poisson|math-foundations/distributions|PR8
Normal, standard normal|-|ST3
t-distribution|-|ST6
Chi-squared distribution|-|ST5
Cumulative distribution function|-|ST2
Conditional density|-|PR11
Central limit theorem|math-foundations/lln-and-clt|PR14
Confidence interval|-|ST4, ST7, ST8
z-test|-|ST9, ST10
t-test|-|ST11
Chi-squared test|-|ST12
""", "L": """
Vector space|math-foundations/vectors|LA1
Subspaces|-|LA1
Linear dependence and independence|math-foundations/rank-and-systems|LA2
Matrices|math-foundations/matrices, math-foundations/matrix-multiplication|LA3
Projection matrix|-|LA12
Orthogonal matrix|math-foundations/svd|LA11
Idempotent matrix|-|LA12
Partition matrix|-|LA14
Quadratic forms|math-foundations/spd-matrices|LA13
Systems of linear equations|math-foundations/rank-and-systems|LA5
Gaussian elimination|-|LA4
Eigenvalues and eigenvectors|math-foundations/eigenvectors|LA9, LA10
Determinant|math-foundations/matrices|LA7
Rank|math-foundations/rank-and-systems|LA8
Nullity|-|LA8
Projections|math-foundations/dot-product|LA12
LU decomposition|-|LA6
Singular value decomposition|math-foundations/svd|LA15
""", "C": """
Functions of one variable|math-foundations/derivatives|CA1
Limits|math-foundations/derivatives|CA2
Continuity and differentiability|math-foundations/derivatives|CA3
Taylor series|-|CA4
Maxima and minima|math-foundations/derivatives|CA5
Optimisation in one variable|math-foundations/derivatives, math-foundations/gradient-descent|CA6
""", "D": """
Programming in Python|-|ALG1, ALG23, ALG24, ALG2, ALG25, ALG26, ALG3, ALG27, ALG4
Stacks|-|ALG6
Queues|-|ALG7
Linked lists|-|ALG8
Trees|-|ALG9, ALG10, ALG21, ALG22
Hash tables|-|ALG11
Linear and binary search|-|ALG12
Selection, bubble and insertion sort|-|ALG13
Merge sort|-|ALG5, ALG14
Quicksort|-|ALG15
Graph theory basics|-|ALG16, ALG28, ALG29
Traversals|-|ALG17, ALG18, ALG19
Shortest path|-|ALG20, ALG30
""", "B": """
ER model|-|DB1, DB2
Relational model, relational algebra|-|DB4, DB5
Tuple calculus|-|DB6
SQL|-|DB7, DB8, DB9
Integrity constraints|-|DB3
Normal forms|-|DB10, DB11, DB12, DB13
File organisation|-|DB14
Indexing|-|DB15, DB16
Data types|-|DB17
Normalisation of values|data-workflow/scaling-and-transforms|DB17
Discretisation|data-workflow/preprocessing-is-modelling|DB18
Sampling|model-selection/train-validation-test|DB18
Compression|pca/low-rank-approximation|DB18
Multidimensional schemas|-|DB19
Concept hierarchies|-|DB20
Measures: categories and computation|-|DB19
""", "M": """
Regression and classification problems|data-workflow/regression-classification-or-ranking, evaluation/the-confusion-matrix, evaluation/precision-recall-and-f1, evaluation/roc-auc-and-pr-curves|ML1, ML11
Simple linear regression|linear-regression/what-best-means, linear-regression/why-squared-error|ML1
Multiple linear regression|linear-regression/multiple-linear-regression, linear-regression/the-normal-equation|ML2
Ridge regression|regularized-regression/ridge-regression|ML2
Logistic regression|logistic-regression/the-sigmoid, logistic-regression/the-decision-boundary, logistic-regression/log-loss|ML3
k-nearest neighbours|k-nearest-neighbors/classification-by-majority-vote, k-nearest-neighbors/the-role-of-k, k-nearest-neighbors/the-bayes-classifier-and-bayes-error|ML4
Naive Bayes|naive-bayes/bayes-rule-as-a-classifier, naive-bayes/conditional-independence, naive-bayes/generative-vs-discriminative|ML5
Linear discriminant analysis|logistic-regression/generative-twin-naive-bayes-lda|ML6
Support vector machine|support-vector-machines, support-vector-machines/the-maximum-margin-hyperplane, support-vector-machines/soft-margin-slack-and-c, support-vector-machines/the-kernel-trick|ML7
Decision trees|decision-trees/what-makes-a-good-split, decision-trees/impurity-measures|ML8
Bias-variance trade-off|linear-regression/bias-variance-revisited|ML10
Leave-one-out|model-selection/how-many-folds|ML10
k-fold cross-validation|model-selection/cross-validation|ML10
Multi-layer perceptron|perceptron-to-mlp/the-perceptron, perceptron-to-mlp/the-xor-problem, backpropagation/the-backward-pass|ML9
Feed-forward networks|perceptron-to-mlp/a-forward-pass-by-hand, architecture-design/parameters-and-cost|ML9
k-means|k-means/the-k-means-idea, k-means/assign-and-update, k-means/the-objective-inertia|ML12
k-medoids|k-means/k-medoids|ML12
Hierarchical clustering, top-down and bottom-up|k-means/vs-dbscan-gmm-hierarchical|ML13
Single and multiple linkage|-|ML13
Dimensionality reduction|pca/why-reduce|ML14
Principal component analysis|pca/centering-and-covariance, pca/eigenvectors, pca/scree-and-explained-variance|ML14
""", "A": """
Uninformed search|-|AI1, AI2
Informed search|-|AI3, AI4
Adversarial search|-|AI5, AI6
Propositional logic|-|AI7, AI8, AI9
Predicate logic|-|AI10, AI11
Conditional independence representation|-|AI12, AI13
Exact inference by variable elimination|-|AI14
Approximate inference by sampling|-|AI15
"""}

# Pages with problems that aren't on the calendar by themselves, and the page before which they're needed: integrals undo the
# chain rule, and every mean is a sum sign.
BEFORE = {"PR5": ["math-foundations/symbols-and-school-maths"], "CA7": ["math-foundations/derivatives", "math-foundations/chain-rule"]}

# The study calendar: day | maths | computing | anything else. Every page above appears exactly once, after the pages
# it leans on. exam_audit.py checks that, adds the links, and writes the result into docs/exam-plan.md.
CALENDAR = """
Phase 1: probability and programming
Thu 24 Dec|||**The official [sample paper](https://gate2024.iisc.ac.in/wp-content/uploads/2023/11/GATE2024DASampleQuestionPaperFinal.pdf)**, 2.5 hours, no notes. It has no aptitude section. A low score is fine, it's the starting line
Fri 25|PR1 PR2|ALG1 ALG23
Sat 26|PR3 PR4|ALG24 ALG2
Sun 27|ST1|ALG25
Mon 28|PR5 PR6|ALG26 ALG3
Tue 29|PR7 PR8|ALG27 ALG4
Wed 30|CA7 PR9|ALG5 ALG6
Thu 31|ST2 PR10|ALG7 ALG8
Fri 1 Jan|ST3 PR11|ALG9 ALG10
Sat 2|PR12 PR13|ALG21 ALG22
Sun 3|PR14|ALG11
Mon 4|ST4 ST5|ALG12 ALG13
Tue 5|ST6 ST7|ALG14 ALG15
Wed 6|ST8 ST9|ALG16 ALG28
Thu 7|ST10 ST11|ALG17 ALG18
Fri 8|ST12 CA1|ALG29 ALG19
Phase 2: calculus, linear algebra and databases
Sat 9|CA2 CA3|ALG20 ALG30
Sun 10|CA4|DB1|Mixed set: [probability](../src/app/learn/math-foundations/mixed-probability/page.tsx)
Mon 11|CA5 CA6|DB2 DB3
Tue 12|LA1 LA2|DB4 DB5
Wed 13|LA3 LA4|DB6 DB7
Thu 14|LA5 LA6|DB8 DB9
Fri 15|LA7 LA8|DB10 DB11
Sat 16|LA9 LA10|DB12 DB13
Sun 17|||**The 2024 paper**, 3 hours, timed. Mark it and list every lost mark
Mon 18|LA11 LA12|DB14 DB15
Tue 19|LA13 LA14|DB16
Phase 3: machine learning, search and logic
Wed 20|LA15 ML1|DB17 DB18
Thu 21|ML2 ML3|DB19 DB20
Fri 22|ML4 ML5|AI1 AI2
Sat 23|ML6 ML7|AI3 AI4
Sun 24|ML8|AI5|Mixed sets: [programming](../src/app/learn/programming-and-algorithms/mixed-programming/page.tsx), [linear algebra with calculus](../src/app/learn/math-foundations/mixed-linear-algebra-and-calculus/page.tsx)
Mon 25|ML9|AI6 AI7
Tue 26|ML10 ML11|AI8 AI9
Wed 27|ML12 ML13|AI10 AI11
Thu 28|ML14|AI12 AI13
Fri 29||AI14 AI15|Catch up on maths
Sat 30|||Mixed sets: [databases](../src/app/learn/databases/mixed-databases/page.tsx), [machine learning](../src/app/learn/model-selection/mixed-machine-learning/page.tsx), [search, logic and uncertainty](../src/app/learn/search-and-reasoning/mixed-search-and-logic/page.tsx)
"""

# What the study route on the site (/learn/revision) says on the days that aren't about pages. Pages of the site never name the
# exam, so these are worded for anybody. A link stands behind a second bar. Days without a line here take their mixed sets from CALENDAR.
ROUTE = {
    "Thu 24 Dec": "If you can get a past paper, sit it now, without notes. A low score is fine. It's the starting line.",
    "Sun 17": "A past paper, three hours, timed. Mark it, and list every lost mark.",
    "Fri 29": "Catch up on the maths pages you skipped.",
}
# The last stretch: number of days | what to do | link. It follows straight after the calendar.
LAST = """
1|A past paper, timed. Mark it the same day.
3|Repair: go back to the page behind every lost mark, and do the problems there that you missed.
1|Timed paper one|/learn/revision/paper-one
2|Repair.
1|Another past paper, timed, at the hour of the day that counts.
2|Repair. Then one more mixed set: where subjects meet|/learn/search-and-reasoning/where-subjects-meet
1|Timed paper two|/learn/revision/paper-two
1|Repair, but only what's quick.
1|Every problem that's still waiting for you|/practice
1|The seven one-page summaries. Stop early.|/learn/revision/probability-and-statistics
1|The day itself. You're ready.
"""
PHASES = ["Probability and programming", "Calculus, linear algebra and databases", "Machine learning, search and logic", "Papers and repairs"]

# Pages that exist and have practice: id -> route. Everything else in PAGES is still to build.
_m, _a, _s = "math-foundations/", "programming-and-algorithms", "statistical-inference/"
BUILT = {
    "PR1": _m + "counting", "PR2": _m + "shares-and-overlaps", "PR3": _m + "events-and-conditioning", "PR4": _m + "bayes",
    "PR5": _m + "random-variables", "PR6": _m + "expectation-and-variance", "PR7": _m + "binomial", "PR8": _m + "poisson",
    "PR9": _m + "densities", "CA7": _m + "integrals", "CA1": _m + "functions-and-growth", "CA2": _m + "limits", "CA3": _m + "continuity-and-differentiability",
    "CA4": _m + "taylor-series", "CA5": _m + "maxima-and-minima", "CA6": _m + "optimising-on-an-interval",
    "DB1": "databases", "DB2": "databases/from-diagram-to-tables", "DB3": "databases/keys-and-null",
    **{f"DB{i}": "databases/" + v for i, v in enumerate(("relational-algebra", "sets-and-division", "tuple-calculus", "sql-one-table", "joins-and-groups", "nested-queries", "functional-dependencies",
        "finding-keys", "normal-forms", "splitting-tables", "file-organisation", "indexes", "b-plus-trees",
        "types-and-scaling", "bins-samples-and-codes", "warehouse-schemas", "cubes"), 4)},
    **{f"LA{i}": _m + v for i, v in enumerate(("vectors", "basis-and-dimension", "matrix-multiplication", "gaussian-elimination", "rank-and-systems", "lu-decomposition", "determinants",
        "four-subspaces", "eigenvectors", "diagonalisation", "orthogonal-matrices", "projections", "spd-matrices", "partitioned-matrices", "svd"), 1)}, "PR10": _m + "uniform-and-exponential", "PR11": _m + "joint-distributions",
    "PR12": _m + "conditional-expectation", "PR13": _m + "independence", "PR14": _m + "lln-and-clt",
    "ML1": "linear-regression/a-line-by-hand", "ML2": "regularized-regression/ridge-by-hand", "ML3": "logistic-regression/by-hand",
    "ML4": "k-nearest-neighbors/by-hand", "ML5": "naive-bayes/by-hand", "ML6": "logistic-regression/linear-discriminants", "ML7": "support-vector-machines/by-hand",
    "ML8": "decision-trees/by-hand", "ML9": "perceptron-to-mlp/by-hand", "ML10": "model-selection/by-hand", "ML11": "evaluation/by-hand",
    "ML12": "k-means/by-hand", "ML13": "k-means/hierarchical-clustering", "ML14": "pca/by-hand",
    "AI1": "search-and-reasoning", **{f"AI{i}": "search-and-reasoning/" + v for i, v in enumerate(("uniform-cost-and-deepening", "greedy-and-a-star", "heuristics", "minimax", "alpha-beta-pruning",
        "propositional-logic", "models-and-entailment", "normal-forms-and-resolution", "predicate-logic", "quantifiers",
        "bayesian-networks", "independence-from-a-graph", "variable-elimination", "inference-by-sampling"), 2)},
    "ALG1": _a,
    **{k: f"{_a}/{v}" for k, v in {
        "ALG2": "lists-sets-and-dictionaries", "ALG3": "scope-and-closures", "ALG4": "reading-recursion",
        "ALG5": "growth-rates-and-recurrences", "ALG6": "stacks", "ALG7": "queues-and-deques", "ALG8": "linked-lists",
        "ALG9": "binary-trees", "ALG10": "tree-traversals", "ALG11": "hash-tables",
        "ALG12": "linear-and-binary-search", "ALG13": "simple-sorts", "ALG14": "merge-sort",
        "ALG15": "quicksort", "ALG16": "graphs-and-paths", "ALG17": "breadth-first-search",
        "ALG18": "depth-first-search", "ALG19": "topological-order", "ALG20": "shortest-paths-with-weights",
        "ALG21": "binary-search-trees", "ALG22": "heaps", "ALG23": "operators-and-truth", "ALG24": "strings-and-slices",
        "ALG25": "loops-and-comprehensions", "ALG26": "arguments-and-errors", "ALG27": "classes-and-objects",
        "ALG28": "euler-trails", "ALG29": "bridges-and-strong-pieces", "ALG30": "all-pairs-shortest-paths",
    }.items()},
    # the statistical inference track, which was already built to this standard
    **{f"ST{i}": _s + r for i, r in enumerate((
        "describing-a-sample", "the-cdf", "the-standard-normal", "estimators-and-bias", "the-chi-squared-distribution",
        "students-t", "what-95-means", "t-intervals", "the-logic-of-a-test", "z-tests", "t-tests",
        "chi-squared-tests"), 1)},
}
