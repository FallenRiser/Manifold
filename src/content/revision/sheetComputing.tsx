import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { Alg } from "@/components/dbDraw";
import { Fo } from "@/components/logicDraw";
import type { Block } from "@/components/OnePage";
import { P } from "./pages";

// One page each for programming, databases, machine learning, and search with logic. Left: what a question looks like.
// Right: what to do. The facts about running code and tables were tried out, see scripts/sheet_facts.py.
const r = String.raw;
const n1 = <M>{r`O(1)`}</M>, ln = <M>{r`O(\log n)`}</M>, lin = <M>{r`O(n)`}</M>, nln = <M>{r`O(n \log n)`}</M>, sq = <M>{r`O(n^2)`}</M>;

export const PROGRAMMING_SHEET: Block[] = [
  {
    title: "Reading Python",
    lines: [
      { see: <><code>b = a</code> with a list</>, know: <>Two names, one list. <code>a[:]</code> is a copy, but lists inside it are still shared</>, from: P.names },
      { see: <><code>a += [1]</code>, <code>a = a + [1]</code></>, know: <>The first changes the list for everybody. The second makes a new one</>, from: P.names },
      { see: <><code>def f(x, L=[])</code></>, know: <>The default is made once and remembers. Use <code>None</code></>, from: P.names },
      { see: <><code>-7 // 2</code>, <code>-7 % 2</code></>, know: <>−4 and 1. <code>//</code> rounds down, and <code>%</code> has the sign of the divisor. <code>**</code> goes from the right</>, from: P.ops },
      { see: <><code>x and y</code>, <code>x or y</code></>, know: <>They give back one of the two values, not always <code>True</code> or <code>False</code>. Empty things, 0 and <code>None</code> count as false</>, from: P.ops },
      { see: <><code>s[a:b:k]</code></>, know: <><code>b</code> isn&rsquo;t included. <code>s[::-1]</code> is backwards. Too large borders do no harm</>, from: P.text },
      { see: <><code>L = L.sort()</code></>, know: <>Gives <code>None</code>, and so do <code>append</code> and <code>reverse</code>. <code>sorted(L)</code> gives a new list</>, from: P.lists },
      { see: <>A name inside a function</>, know: <>Any assignment makes it local, for the whole function. <code>nonlocal</code> and <code>global</code> change that</>, from: P.scope },
      { see: <>Functions made in a loop</>, know: <>They look <code>i</code> up when they&rsquo;re called. <code>i=i</code> in the brackets freezes it</>, from: P.scope },
      { see: <>A list in the class body</>, know: <>Shared by all objects. <code>self.x = …</code> makes an own one</>, from: P.objects },
      { see: <>A generator</>, know: <>Runs only when asked, and only once</>, from: P.loops },
    ],
  },
  {
    title: "How fast does it grow?",
    lines: [
      { see: <><M>{r`T(n) = a\,T(n/b) + n^d`}</M></>, know: <>Compare <M>d</M> with <M>{r`c = \log_b a`}</M>. Larger wins: <M>{r`n^d`}</M> or <M>{r`n^c`}</M>. Equal: <M>{r`n^d \log n`}</M></>, from: P.growth },
      { see: <><M>{r`T(n-1)`}</M> on the right</>, know: <><M>{r`T(n-1) + n`}</M>: <M>{r`n^2`}</M>. <M>{r`2T(n-1) + 1`}</M>: <M>{r`2^n`}</M></>, from: P.growth },
      { see: <>A recursive function</>, know: <>Write down the base case, then the first few values. Count calls with an equation of their own</>, from: P.recur },
      { see: <>Cost in Python</>, know: <>Index and <code>append</code>: 1. <code>in</code> on a list: <M>n</M>, on a set or dictionary: about 1. <code>insert(0, x)</code>: <M>n</M></>, from: P.lists },
    ],
  },
  {
    title: "Structures",
    lines: [
      { see: <>Stack, queue</>, know: <>Last in, first out. First in, first out. In a ring, the next free place is <M>{r`(\text{front} + \text{count}) \bmod m`}</M></>, from: P.queues },
      { see: <>Linked list</>, know: <>Front: <M>{r`O(1)`}</M>. Finding: <M>{r`O(n)`}</M>. Removing the last one needs the one before it</>, from: P.linked },
      { see: <>Binary tree of height <M>h</M></>, know: <>From <M>{r`h + 1`}</M> to <M>{r`2^{h+1} - 1`}</M> nodes, counting <M>h</M> in edges. Leaves = nodes with two children + 1</>, from: P.trees },
      { see: <>How many shapes?</>, know: <><M>{r`\tfrac{1}{n+1}\binom{2n}{n}`}</M>: 1, 2, 5, 14, 42. Also the number of search trees on <M>n</M> keys</>, from: P.trees },
      { see: <>Traversals</>, know: <>Inorder sorts a search tree. To rebuild a tree, you need inorder and one more</>, from: P.walks },
      { see: <>Search tree</>, know: <>All costs follow the height: <M>{r`\log n`}</M> at best, <M>n</M> for sorted input. Delete with two children: put the next larger key there</>, from: P.bst },
      { see: <>Heap in an array</>, know: <>Children of <M>i</M>: <M>{r`2i + 1`}</M> and <M>{r`2i + 2`}</M>. Insert and remove: <M>{r`\log n`}</M>. Building from <M>n</M> items: only <M>{r`O(n)`}</M></>, from: P.heaps },
      { see: <>Hash table, load <M>{r`\alpha = n/m`}</M></>, know: <>Chaining: <M>{r`1 + \alpha`}</M>. Probing: steps from the <em>home</em>, always modulo <M>m</M></>, trap: <>deleting leaves a marker, never a hole.</>, from: P.hash },
      { see: <>Binary search</>, know: <>At most <M>{r`\lfloor \log_2 n \rfloor + 1`}</M> looks, and only in a sorted array</>, from: P.find },
    ],
  },
  {
    title: "Sorting",
    table: {
      head: ["", "best", "average", "worst", "stable", "extra space"],
      rows: [
        opts("Selection", sq, sq, sq, "no", n1),
        opts("Bubble, stops early", lin, sq, sq, "yes", n1),
        opts("Insertion", lin, sq, sq, "yes", n1),
        opts("Merge", nln, nln, nln, "yes", lin),
        opts("Quick", nln, nln, sq, "no", <>{ln} on average</>),
        opts("Heap", nln, nln, nln, "no", n1),
      ],
    },
  },
  {
    title: "Graphs",
    lines: [
      { see: <>Degrees</>, know: <>Add up to <M>{r`2|E|`}</M>. A tree is connected and has <M>{r`n - 1`}</M> edges. Bipartite: no odd cycle</>, from: P.graph },
      { see: <>Walks with <M>k</M> steps</>, know: <>The entries of <M>{r`A^k`}</M></>, from: P.graph },
      { see: <>Use every edge once</>, know: <>Connected, with 0 nodes of odd degree (a round trip) or 2 (from one to the other)</>, from: P.euler },
      { see: <>Breadth-first</>, know: <>A queue. Fewest edges to every node. <M>{r`O(V + E)`}</M></>, from: P.bfs },
      { see: <>Depth-first</>, know: <>A stack. An arrow back to an open node means a cycle. <M>{r`O(V + E)`}</M></>, from: P.dfs },
      { see: <>Bridges, strong pieces</>, know: <>A bridge lies on no cycle. In a strong piece, everybody reaches everybody</>, from: P.strong },
      { see: <>What has to come first?</>, know: <>Topological order, only without cycles: take a node with no arrows coming in, remove it, repeat</>, from: P.topo },
      { see: <>Cheapest way</>, know: <>Dijkstra without negative weights. Bellman-Ford with them: <M>{r`V - 1`}</M> rounds, <M>{r`O(VE)`}</M>. All pairs: Floyd-Warshall, <M>{r`O(V^3)`}</M></>, trap: <>if one more round still improves something, there&rsquo;s a negative cycle.</>, from: P.short },
    ],
  },
];

export const DATABASE_SHEET: Block[] = [
  {
    title: "Designing",
    lines: [
      { see: <>Keys</>, know: <>Superkey: determines everything. Candidate key: one from which nothing can be left out. The primary key is one of those, and never NULL</>, from: P.keys },
      { see: <>From a diagram to tables</>, know: <>One to many: a foreign key on the many side. Many to many: a table of its own. A list of values: a table of its own. Weak entity: owner&rsquo;s key + its own part</>, from: P.ertables },
      { see: <>What can break a foreign key?</>, know: <>Adding or changing a child. Deleting or changing a parent</>, trap: <>NULL in the child is allowed.</>, from: P.keys },
    ],
  },
  {
    title: "Asking",
    lines: [
      { see: <>Algebra</>, know: <><Alg>{"σ"}</Alg> picks rows, <Alg>{"π"}</Alg> picks columns and removes repeats, <Alg>{"⋈"}</Alg> joins where the shared columns agree</>, trap: <>without shared columns, a natural join gives all pairs.</>, from: P.algebra },
      { see: <>&ldquo;every&rdquo;, &ldquo;all&rdquo;</>, know: <>Division: <Alg>{"R ÷ S"}</Alg>. In SQL, <code>NOT EXISTS</code> twice: there&rsquo;s none that&rsquo;s missing</>, from: P.division },
      { see: <>Tuple calculus</>, know: <>∀ goes with ⇒, ∃ goes with ∧</>, from: P.tuples },
      { see: <>In which order does SQL work?</>, know: <><code>FROM</code>, <code>WHERE</code>, <code>GROUP BY</code>, <code>HAVING</code>, <code>SELECT</code>, <code>ORDER BY</code>, <code>LIMIT</code></>, from: P.sqlone },
      { see: <>NULL</>, know: <>Every comparison with it is unknown, and <code>WHERE</code> keeps only what&rsquo;s true. <code>COUNT(*)</code> counts rows, <code>COUNT(x)</code> and <code>AVG(x)</code> skip NULL</>, trap: <><code>NOT IN</code> with a NULL in the list gives nothing.</>, from: P.sqlone },
      { see: <>Left join</>, know: <>Keeps every row on the left. A condition on the right table belongs in <code>ON</code></>, trap: <>in <code>WHERE</code>, it throws the unmatched rows out again.</>, from: P.sqljoin },
      { see: <>A query inside a query</>, know: <>If it mentions the outer row, think of it as running once for each</>, from: P.sqlnest },
    ],
  },
  {
    title: "Normal forms",
    lines: [
      { see: <>Is X a key?</>, know: <>Close it: add everything that follows, until nothing new comes. A column that&rsquo;s never on a right side is in every key</>, from: P.findkeys },
      { see: <>For every X → A that isn&rsquo;t trivial</>, know: <><b>BCNF:</b> X is a superkey. <b>Third:</b> or A is part of some key. <b>Second:</b> no column outside the keys depends on just a part of one</>, trap: <>&ldquo;part of some key&rdquo; means any candidate key.</>, from: P.forms },
      { see: <>Split in two, nothing lost?</>, know: <>The shared columns have to determine one of the two parts</>, from: P.split },
      { see: <>Are the dependencies kept?</>, know: <>Third normal form can always keep them. Boyce-Codd sometimes can&rsquo;t</>, from: P.split },
    ],
  },
  {
    title: "On the disk",
    lines: [
      { see: <>How many blocks?</>, know: <><M>{r`\lfloor B/R \rfloor`}</M> records in each, then round <em>up</em></>, from: P.files },
      { see: <>Finding one record</>, know: <>Heap: half the blocks on average. Sorted: <M>{r`\lceil \log_2 b \rceil`}</M>. Hash: about 1, but no ranges</>, from: P.files },
      { see: <>Sparse or dense?</>, know: <>Sparse: one entry for each block, only along the order of the file. Any other index is dense</>, from: P.index },
      { see: <>Size of a B+ node</>, know: <><M>p</M> pointers and <M>{r`p - 1`}</M> keys have to fit into a block. At least <M>{r`\lceil p/2 \rceil`}</M> pointers, except in the root</>, from: P.bplus },
      { see: <>Insert into a full node</>, know: <>Leaf: split, <em>copy</em> a key up. Inner node: split, <em>move</em> a key up. Only a split root makes the tree higher</>, from: P.bplus },
    ],
  },
  {
    title: "Preparing and warehousing",
    lines: [
      { see: <>Scaling</>, know: <>Min-max: <M>{r`\tfrac{x - \min}{\max - \min}`}</M>. Z-score: <M>{r`\tfrac{x - \mu}{\sigma}`}</M>. With outliers: median and quartiles</>, from: P.scale },
      { see: <>Kinds of data</>, know: <>Nominal: names. Ordinal: an order. Interval: differences. Ratio: a true zero, so &ldquo;twice as much&rdquo; makes sense</>, from: P.scale },
      { see: <>Bins</>, know: <>Equal width: the range divided by <M>k</M>. Equal depth: the same number in each</>, from: P.bins },
      { see: <>Huffman</>, know: <>Merge the two rarest, again and again. The sum of all merges is the total length</>, from: P.bins },
      { see: <>Star or snowflake?</>, know: <>Both: facts in the middle, dimensions around. A snowflake splits its dimensions into more tables</>, from: P.stars },
      { see: <>Can it be built from parts?</>, know: <>Sum, count, min and max: yes. Average: from sum and count. Median: no</>, from: P.stars },
      { see: <>How many cuboids?</>, know: <><M>{r`2^n`}</M> for <M>n</M> dimensions. With <M>{r`L_i`}</M> levels in each: <M>{r`\prod (L_i + 1)`}</M>. <code>ROLLUP</code> gives <M>{r`n + 1`}</M>, <code>CUBE</code> all <M>{r`2^n`}</M></>, from: P.cubes },
      { see: <>Moving through a cube</>, know: <>Roll up: coarser. Drill down: finer. Slice: fix one dimension. Dice: a part of several. Pivot: turn it</>, from: P.cubes },
    ],
  },
];

export const LEARNING_SHEET: Block[] = [
  {
    title: "Lines and curves",
    lines: [
      { see: <>A line by least squares</>, know: <>Slope <M>{r`\tfrac{\sum (x - \bar x)(y - \bar y)}{\sum (x - \bar x)^2}`}</M>, through <M>{r`(\bar x, \bar y)`}</M>. Through the origin: <M>{r`\tfrac{\sum xy}{\sum x^2}`}</M></>, from: P.line },
      { see: <><M>{r`R^2`}</M></>, know: <><M>{r`1 - \tfrac{\sum (y - \hat y)^2}{\sum (y - \bar y)^2}`}</M>. With one feature: the squared correlation</>, from: P.line },
      { see: <>Several features</>, know: <><M>{r`\mathbf w = (X^\top X)^{-1} X^\top \mathbf y`}</M>. The residuals are perpendicular to every column</>, from: P.ridge },
      { see: <>Ridge</>, know: <><M>{r`(X^\top X + \lambda I)^{-1} X^\top \mathbf y`}</M>. Smaller weights, more bias, less variance. Always one solution</>, trap: <>weights shrink, but don&rsquo;t become exactly 0.</>, from: P.ridge },
      { see: <>Logistic regression</>, know: <><M>{r`p = \tfrac{1}{1 + e^{-z}}`}</M> with <M>{r`z = \mathbf w \cdot \mathbf x + b`}</M>, the log odds. One more <M>{r`x_j`}</M> multiplies the odds by <M>{r`e^{w_j}`}</M></>, from: P.logit },
      { see: <>Its loss and gradient</>, know: <><M>{r`-\ln`}</M> of the chance given to the right class. Gradient: <M>{r`(p - y)\,\mathbf x`}</M></>, from: P.logit },
    ],
  },
  {
    title: "Classifiers",
    lines: [
      { see: <><M>k</M> nearest neighbours</>, know: <>Small <M>k</M>: ragged, high variance. Large <M>k</M>: smooth, high bias. No training, slow predictions</>, trap: <>scale the features first.</>, from: P.knn },
      { see: <>Naive Bayes</>, know: <><M>{r`P(c) \prod_j P(x_j \mid c)`}</M>, compare the classes, then divide by the sum. Smoothing: <M>{r`\tfrac{\text{count} + 1}{n + \text{values}}`}</M></>, from: P.nbayes },
      { see: <>Counting its parameters</>, know: <>Yes or no features, <M>K</M> classes, <M>d</M> features: <M>{r`K - 1 + Kd`}</M>. Without the assumption: <M>{r`K - 1 + K(2^d - 1)`}</M></>, from: P.nbayes },
      { see: <>Fisher&rsquo;s direction</>, know: <><M>{r`S_W^{-1}(\mathbf m_1 - \mathbf m_2)`}</M>. At most <M>{r`K - 1`}</M> directions for <M>K</M> classes</>, from: P.lda },
      { see: <>Support vector machine</>, know: <>Smallest <M>{r`\tfrac12\lVert\mathbf w\rVert^2`}</M> with <M>{r`y(\mathbf w \cdot \mathbf x + b) \ge 1`}</M>. The street is <M>{r`2/\lVert\mathbf w\rVert`}</M> wide. Only the support vectors matter</>, from: P.svm },
      { see: <>Soft margin</>, know: <>Add <M>{r`C \sum \max(0, 1 - y\,f(\mathbf x))`}</M>. Large <M>C</M>: narrow street, few violations</>, from: P.svm },
      { see: <>Splitting a tree</>, know: <>Entropy <M>{r`-\sum p \log_2 p`}</M>, Gini <M>{r`1 - \sum p^2`}</M>. Gain: parent minus the children, <em>weighted by size</em></>, from: P.dtree },
    ],
  },
  {
    title: "Networks",
    lines: [
      { see: <>How many parameters?</>, know: <>Each layer: <M>{r`(\text{in} + 1) \cdot \text{out}`}</M>, the 1 for the bias</>, from: P.nets },
      { see: <>Perceptron</>, know: <>Only when it&rsquo;s wrong: <M>{r`\mathbf w \leftarrow \mathbf w + y\mathbf x`}</M>, <M>{r`b \leftarrow b + y`}</M>. Stops only if a line can separate the classes</>, from: P.nets },
      { see: <>Slopes</>, know: <>Sigmoid: <M>{r`\sigma(1 - \sigma) \le \tfrac14`}</M>. ReLU: 1 or 0. Tanh: <M>{r`1 - \tanh^2`}</M></>, from: P.nets },
      { see: <>Backward pass</>, know: <>Slope at the output, times the weight, times the slope of the activation, layer by layer. Softmax with cross-entropy: <M>{r`\mathbf p - \mathbf y`}</M></>, from: P.nets },
    ],
  },
  {
    title: "Judging",
    lines: [
      { see: <>Bias or variance?</>, know: <>Error = bias² + variance + noise. Both errors high: bias. A large gap between them: variance</>, from: P.folds },
      { see: <>How many fits?</>, know: <><M>k</M> folds: <M>k</M> for each setting. Leave-one-out: <M>n</M>. Then once more for the winner</>, trap: <>scale and select features inside each fold.</>, from: P.folds },
      { see: <>Precision, recall</>, know: <><M>{r`\tfrac{TP}{TP + FP}`}</M>, <M>{r`\tfrac{TP}{TP + FN}`}</M>, and <M>{r`F_1 = \tfrac{2TP}{2TP + FP + FN}`}</M></>, from: P.metrics },
      { see: <>ROC curve</>, know: <>Recall against <M>{r`\tfrac{FP}{FP + TN}`}</M>. The area: how often a random positive scores above a random negative</>, from: P.metrics },
    ],
  },
  {
    title: "Without labels",
    lines: [
      { see: <><M>k</M>-means</>, know: <>Assign to the nearest centre, move each centre to its mean, repeat. The sum of squares never rises, but it can stop at a local best</>, from: P.kmeans },
      { see: <><M>k</M>-medoids</>, know: <>Centres are data points. Needs only distances, and one far point does less harm</>, from: P.kmeans },
      { see: <>Hierarchical clustering</>, know: <>Merge the nearest two. Single: smallest distance, makes chains. Complete: largest. Average: the mean of all pairs</>, from: P.hier },
      { see: <>Principal components</>, know: <>Centre, covariance matrix, its eigenvectors. Share explained: <M>{r`\lambda_1 / \sum \lambda`}</M>. Score: <M>{r`\mathbf v \cdot (\mathbf x - \boldsymbol\mu)`}</M></>, trap: <>subtract the mean, and use a direction with length 1.</>, from: P.pca },
    ],
  },
];

export const SEARCH_SHEET: Block[] = [
  {
    title: "Which search?",
    table: {
      head: ["", "takes next", "finds the cheapest?", "time", "memory"],
      rows: [
        opts("Breadth-first", "the shallowest", "if all steps cost the same", <M>{r`b^d`}</M>, <M>{r`b^d`}</M>),
        opts("Depth-first", "the deepest", "no", <M>{r`b^m`}</M>, <M>{r`bm`}</M>),
        opts("Iterative deepening", "depth-first, limit + 1 each round", "if all steps cost the same", <M>{r`b^d`}</M>, <M>{r`bd`}</M>),
        opts("Uniform cost", <>smallest <M>g</M></>, "yes, if no cost is negative", "all that’s cheaper", "the same"),
        opts("Greedy", <>smallest <M>h</M></>, "no", <M>{r`b^m`}</M>, <M>{r`b^m`}</M>),
        opts("A*", <>smallest <M>{r`g + h`}</M></>, <>yes, if <M>h</M> is admissible</>, "depends on h", "the same"),
      ],
    },
  },
  {
    title: "Search and games",
    lines: [
      { see: <>Nodes in a full tree</>, know: <><M>{r`1 + b + b^2 + \dots + b^d = \tfrac{b^{d+1} - 1}{b - 1}`}</M></>, from: P.states },
      { see: <>Admissible, consistent</>, know: <>Never too high: <M>{r`h \le`}</M> the true cost. Consistent: <M>{r`h(n) \le c(n, n') + h(n')`}</M>. Consistent, with <M>{r`h = 0`}</M> at the goal, implies admissible</>, trap: <>with a list of finished states, A* needs consistent, or has to reopen them.</>, from: P.heur },
      { see: <>Combining heuristics</>, know: <>The larger of two admissible ones is admissible, and better. The sum isn&rsquo;t, in general</>, from: P.heur },
      { see: <>Minimax</>, know: <>From the leaves up: max takes the largest, min the smallest, chance the average</>, from: P.minimax },
      { see: <>Alpha-beta</>, know: <><M>α</M>: what max has for certain. <M>β</M>: what min has. Skip the rest when <M>{r`\alpha \ge \beta`}</M>. The value never changes. Best order: about <M>{r`b^{m/2}`}</M> leaves</>, from: P.abeta },
    ],
  },
  {
    title: "Logic",
    lines: [
      { see: <><Fo>{"P -> Q"}</Fo></>, know: <>The same as <Fo>{"~P | Q"}</Fo> and <Fo>{"~Q -> ~P"}</Fo>. False only for <Fo>{"P & ~Q"}</Fo></>, trap: <>the converse <Fo>{"Q -> P"}</Fo> says something else.</>, from: P.prop },
      { see: <>&ldquo;only if&rdquo;, &ldquo;unless&rdquo;</>, know: <>&ldquo;P only if Q&rdquo;: <Fo>{"P -> Q"}</Fo>. &ldquo;P unless Q&rdquo;: <Fo>{"~Q -> P"}</Fo></>, from: P.prop },
      { see: <>Does it follow?</>, know: <>True in every model of what you know. That&rsquo;s so exactly if &ldquo;what you know, and not this&rdquo; has no model</>, from: P.entail },
      { see: <>Resolution</>, know: <>Bring everything into CNF, add the opposite of the goal, and cancel one pair at a time until nothing is left</>, trap: <>never cancel two pairs in one step.</>, from: P.resol },
      { see: <>&ldquo;all&rdquo;, &ldquo;some&rdquo;</>, know: <><Fo>{"all x (Dog(x) -> Barks(x))"}</Fo>, but <Fo>{"some x (Dog(x) & Barks(x))"}</Fo></>, from: P.pred },
      { see: <>&ldquo;exactly one&rdquo;</>, know: <><Fo>{"some x (P(x) & all y (P(y) -> y = x))"}</Fo></>, from: P.pred },
      { see: <>Negate, swap</>, know: <><Fo>{"~all x P(x)"}</Fo> is <Fo>{"some x ~P(x)"}</Fo>. <Fo>{"some y all x R(x, y)"}</Fo> implies <Fo>{"all x some y R(x, y)"}</Fo>, not the reverse</>, from: P.quant },
      { see: <>Move a quantifier inside</>, know: <>∀ goes over ∧, ∃ goes over ∨. The other two only hold in one direction</>, from: P.quant },
    ],
  },
  {
    title: "Uncertainty",
    lines: [
      { see: <>Bayesian network</>, know: <>The joint chance is the product of <M>{r`P(x \mid \text{parents})`}</M>. Yes or no variables: <M>{r`2^{\text{parents}}`}</M> numbers for each</>, from: P.bnet },
      { see: <>Blocked or open?</>, know: <>Chain and fork: seeing the middle <em>blocks</em>. Two arrows meeting: seeing it, or anything below it, <em>opens</em></>, from: P.dsep },
      { see: <>What shields a variable?</>, know: <>Its parents, its children, and its children&rsquo;s other parents</>, from: P.dsep },
      { see: <>Variable elimination</>, know: <>Multiply the tables that contain X, sum X out, repeat. Drop what lies below the question and the evidence. The order decides the size, not the answer</>, from: P.velim },
      { see: <>Sampling</>, know: <>Rejection throws away all that doesn&rsquo;t fit the evidence. Likelihood weighting keeps all and weighs by <M>{r`P(e \mid \text{parents})`}</M>. Gibbs redraws one variable at a time from its neighbours</>, from: P.gibbs },
      { see: <>How exact?</>, know: <><M>{r`\sqrt{p(1-p)/N}`}</M> for <M>N</M> independent samples</>, from: P.gibbs },
    ],
  },
];
