import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import { GraphDraw } from "@/components/drawings";
import { Fo } from "@/components/logicDraw";
import { NetDraw } from "@/components/netDraw";
import type { Problem } from "@/components/Practice";

// Mixed set for search-and-reasoning/where-subjects-meet. Each problem needs an idea from two different subjects, so `from` names two
// pages. Recomputed in scripts/alg_cases/mixall.py.
const r = String.raw;
const ORCHID = "var(--c-theory)";
const at = (path: string, label: string) => ({ href: `/learn/${path}`, label });
const mf = (slug: string, label: string) => at(`math-foundations/${slug}`, label);
const pa = (slug: string, label: string) => at(`programming-and-algorithms/${slug}`, label);
const EXPECT = mf("expectation-and-variance", "Expectation");
const EVENTS = mf("events-and-conditioning", "Events and conditional probability");
const MATRIX = mf("matrix-multiplication", "Matrix algebra");
const ONE = at("databases/sql-one-table", "SQL: one table");

export const WHERE_SUBJECTS_MEET: Problem[] = [
  {
    id: "xa-1", band: 2, from: [pa("hash-tables", "Hash tables"), EXPECT],
    statement: <>10 keys are thrown into a hash table with 90 slots. Each key lands in any slot with the same chance, independently. How many pairs of keys collide, on average? And how many with 20 keys?</>,
    answer: r`\tfrac12,\ \ \tfrac{19}{9}`, verify: "1/2, 19/9",
    solution: (
      <>
        <p>Give each pair a counter that&rsquo;s 1 if the two collide. Its mean is <M>{r`\tfrac1{90}`}</M>, and means add up, whether the pairs are independent or not:</p>
        <MathBlock>{r`\binom{10}{2} \cdot \frac1{90} = \frac{45}{90} = \frac12, \qquad \binom{20}{2} \cdot \frac1{90} = \frac{190}{90} = \frac{19}{9}.`}</MathBlock>
        <p><strong>Check:</strong> twice as many keys make about four times as many collisions. That&rsquo;s why tables get slow so suddenly.</p>
      </>
    ),
  },
  {
    id: "xa-2", band: 3, from: [MATRIX, pa("graphs-and-paths", "Graphs and paths")],
    statement: <>
      <p style={{ margin: "0 0 8px" }}>Let <M>A</M> be the matrix of this graph: 1 where two nodes are joined, 0 elsewhere. What&rsquo;s the trace of <M>{r`A^3`}</M>? And in <M>{r`A^2`}</M>, which number stands in the row of P and the column of S?</p>
      <GraphDraw g="P-Q P-R Q-R Q-S R-S" at={{ P: [0, 0.6], Q: [1.1, 0], R: [1.1, 1.2], S: [2.2, 0.6] }} unit={88} label="P is joined to Q and R, Q to R and S, R to S" accent={ORCHID} />
    </>,
    hints: [<span key="1">You don&rsquo;t have to multiply. What does an entry of <M>{r`A^k`}</M> count?</span>, <span key="2">Walks with <M>k</M> steps. A closed walk with three steps goes round a triangle.</span>],
    answer: r`12,\ \ 2`, verify: "12, 2",
    technique: "powers of the matrix count walks",
    solution: (
      <>
        <p>The diagonal of <M>{r`A^3`}</M> counts closed walks with three steps. Each triangle gives 6 of them: 3 starting points and 2 directions. There are two triangles, PQR and QRS: 12.</p>
        <p>From P to S in two steps: over Q or over R. So 2.</p>
        <p><strong>Check:</strong> the trace of <M>{r`A^2`}</M> counts walks there and back, two for each edge: 10.</p>
      </>
    ),
  },
  {
    id: "xa-3", band: 2, many: true, from: [EVENTS, at("search-and-reasoning/models-and-entailment", "Models and entailment")],
    statement: <><Fo>{"P"}</Fo> and <Fo>{"Q"}</Fo> are statements about a random experiment, both with a chance above 0 and below 1. In every possible outcome, <Fo>{"P -> Q"}</Fo> is true. Which are certain?</>,
    options: opts(<>The chance of P is at most the chance of Q.</>, <M>{r`P(Q \mid P) = 1`}</M>, <>Seeing Q makes P more likely.</>, <>P and Q are independent.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Whenever P happens, so does Q. As sets, P lies inside Q. That gives A and B. For C: <M>{r`P(P \mid Q) = \tfrac{P(P)}{P(Q)}`}</M>, and dividing by a number below 1 makes it larger.</p>
        <p><strong>D</strong> would need <M>{r`P(Q \mid P) = P(Q)`}</M>. But one is 1, and the other isn&rsquo;t.</p>
        <p><strong>Check:</strong> &ldquo;it&rsquo;s a six&rdquo; and &ldquo;it&rsquo;s even&rdquo;: <M>{r`\tfrac16 \le \tfrac12`}</M>, and after hearing &ldquo;even&rdquo;, the six has <M>{r`\tfrac13`}</M>.</p>
      </>
    ),
  },
  {
    id: "xa-4", band: 2, from: [ONE, at("statistical-inference/describing-a-sample", "Describing a sample")],
    statement: (
      <>
        What does the query give? And what&rsquo;s the <em>sample</em> variance of the same values, the one with <M>{r`n - 1`}</M>?
        <RowTable name="T" cols="id* x" rows="1 2 | 2 4 | 3 NULL | 4 4 | 5 6" />
      </>
    ),
    code: `SELECT AVG(x * x) - AVG(x) * AVG(x) FROM T`,
    answer: r`2,\ \ \tfrac83`, verify: "2, 8/3",
    solution: (
      <>
        <p><code>AVG</code> skips the NULL, so there are four values. Mean of the squares <M>{r`\tfrac{4 + 16 + 16 + 36}{4} = 18`}</M>, square of the mean 16: the variance is 2.</p>
        <p>With <M>{r`n - 1`}</M> below: the squared distances add up to <M>{r`4 \cdot 2 = 8`}</M>, and <M>{r`\tfrac83 \approx 2.67`}</M>.</p>
        <p><strong>Check:</strong> the distances from 4 are −2, 0, 0 and 2. Their squares add up to 8.</p>
      </>
    ),
  },
  {
    id: "xa-5", band: 2, from: [mf("integrals", "Integrals you need for probability"), at("evaluation/by-hand", "Metrics by hand")],
    statement: <>The ROC curve of a model is <M>{r`y = \sqrt x`}</M>, with the false positive rate <M>x</M> and the recall <M>y</M>. What&rsquo;s the area under it? And at which false positive rate is the lead of the recall over the false positive rate, <M>{r`y - x`}</M>, largest?</>,
    answer: r`\tfrac23,\ \ \tfrac14`, verify: "2/3, 1/4",
    solution: (
      <>
        <MathBlock>{r`\int_0^1 \sqrt x\,dx = \frac23, \qquad \frac{1}{2\sqrt x} - 1 = 0 \;\Rightarrow\; x = \frac14.`}</MathBlock>
        <p><strong>Check:</strong> there, the recall is <M>{r`\tfrac12`}</M>, a lead of <M>{r`\tfrac14`}</M>. At <M>{r`x = 0.16`}</M> and at <M>{r`x = 0.36`}</M> it&rsquo;s 0.24.</p>
      </>
    ),
  },
  {
    id: "xa-6", band: 2, from: [pa("reading-recursion", "Reading recursion"), MATRIX],
    statement: <>What two numbers does this print?</>,
    code: `calls = 0
def mul(A, B):
    global calls
    calls += 1
    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]

def power(M, n):
    if n == 0:
        return [[1, 0], [0, 1]]
    H = power(M, n // 2)
    H = mul(H, H)
    return mul(H, M) if n % 2 else H

print(power([[1, 1], [1, 0]], 10)[0][1], calls)`,
    answer: r`55,\ \ 6`, verify: "55, 6",
    solution: (
      <>
        <p>The powers of this matrix hold the Fibonacci numbers: <M>{r`M^2 = \begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M>, <M>{r`M^3 = \begin{pmatrix}3&2\\2&1\end{pmatrix}`}</M>, and so on. Top right in <M>{r`M^{10}`}</M> stands the tenth one: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.</p>
        <p>The calls go through <M>n</M> = 10, 5, 2, 1 and 0. Each squares once, and for the odd ones, 5 and 1, there&rsquo;s one more multiplication: <M>{r`4 + 2 = 6`}</M>.</p>
        <p><strong>Check:</strong> multiplying one after another would take 9. For <M>{r`n = 1000`}</M>, it&rsquo;s 999 against 16.</p>
      </>
    ),
  },
  {
    id: "xa-7", band: 1, from: [mf("maxima-and-minima", "Maxima and minima"), at("statistical-inference/estimators-and-bias", "Estimators and bias")],
    statement: <>A coin shows heads 7 times in 10 throws. For which chance <M>p</M> of heads was that most likely? And four waiting times add up to 20 minutes. If their density is <M>{r`\lambda e^{-\lambda t}`}</M> each, which <M>λ</M> makes them most likely?</>,
    answer: r`0.7,\ \ 0.2`, verify: "0.7, 0.2",
    solution: (
      <>
        <p>Take logarithms, so that products become sums, and set the derivative to 0:</p>
        <MathBlock>{r`\frac7p - \frac{3}{1 - p} = 0 \;\Rightarrow\; p = 0.7, \qquad \frac4\lambda - 20 = 0 \;\Rightarrow\; \lambda = 0.2.`}</MathBlock>
        <p><strong>Check:</strong> 0.7 is the share of heads, and <M>{r`\tfrac1\lambda = 5`}</M> minutes is the mean waiting time. The most likely value is the one you&rsquo;d have guessed.</p>
      </>
    ),
  },
  {
    id: "xa-8", band: 2, many: true, from: [at("databases/functional-dependencies", "Functional dependencies"), at("decision-trees/by-hand", "Decision trees by hand")],
    statement: <>In a table, the dependency X → Y holds. Both columns have at least two different values. Which are certain, for the rows of this table?</>,
    options: opts(<>If you split the rows by X, with one group for each value, every group is pure in Y.</>, <>The information gain of this split about Y is the whole entropy of Y.</>, <>X has at least as many different values as Y.</>, <>If you split the rows by Y, every group is pure in X.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A is just the definition in other words: equal X, equal Y. In pure groups, no entropy is left, so the gain is all of it: B. C: each value of X belongs to one value of Y, and every value of Y must be reached.</p>
        <p><strong>D</strong> would be the dependency Y → X. Two towns can lie in the same country.</p>
        <p><strong>Check:</strong> so a key is the column with the &ldquo;best&rdquo; split of all. It has learnt the rows by heart, and it&rsquo;s useless for new ones.</p>
      </>
    ),
  },
  {
    id: "xa-9", band: 3, from: [pa("quicksort", "Quicksort"), EVENTS],
    statement: <>Quicksort sorts ten different numbers, and picks every pivot at random. How likely is it that the smallest and the largest number are compared directly? And the third smallest and the fifth smallest?</>,
    hints: [<span key="1">Two numbers are only compared when one of them is the pivot. When do they get separated without a comparison?</span>, <span key="2">When a number <em>between</em> them becomes a pivot first. So it depends on who comes first among the two and all numbers between them.</span>],
    answer: r`\tfrac15,\ \ \tfrac23`, verify: "1/5, 2/3",
    technique: "ask who's chosen first among the ones that matter",
    solution: (
      <>
        <p>The smallest and the largest stay together until the first pivot is chosen. If it&rsquo;s one of the two (2 of 10), they&rsquo;re compared. Otherwise they&rsquo;re separated for good: <M>{r`\tfrac{2}{10}`}</M>.</p>
        <p>For the third and the fifth, only three numbers matter: these two and the fourth. Two of the three choices lead to a comparison: <M>{r`\tfrac23`}</M>.</p>
        <p><strong>Check:</strong> neighbours in the sorted order are always compared. Nobody stands between them.</p>
      </>
    ),
  },
  {
    id: "xa-10", band: 2, from: [mf("projections", "Projections"), at("linear-regression/a-line-by-hand", "A line by hand")],
    statement: <>A line is fitted by least squares to (0, 1), (1, 0) and (2, 5). What&rsquo;s the squared length of the vector of residuals? And of the vector of predictions?</>,
    answer: r`6,\ \ 20`, verify: "6, 20",
    solution: (
      <>
        <p>The slope is <M>{r`\tfrac{(-1)(-1) + 1 \cdot 3}{2} = 2`}</M>, and the intercept <M>{r`2 - 2 = 0`}</M>. Predictions: (0, 2, 4), with the squared length 20. Residuals: (1, −2, 1), with 6.</p>
        <p><strong>Check:</strong> the targets have <M>{r`1 + 0 + 25 = 26 = 20 + 6`}</M>. That&rsquo;s Pythagoras: the predictions are a projection, and the residuals are perpendicular to it.</p>
      </>
    ),
  },
  {
    id: "xa-11", band: 3, from: [pa("topological-order", "Topological order"), at("search-and-reasoning/bayesian-networks", "Bayesian networks")],
    statement: <>
      To draw samples from this network, you need an order in which every variable comes after its parents. How many such orders are there? And in how many of them does U come last?
      <NetDraw net="R; W; J|RW; L|J; U|R" rows="R . W / U J . / . L ." label="R and W point at J, J at L, and R at U" />
    </>,
    hints: [<span key="1">Leave U out at first. How many orders do R, W, J and L have?</span>, <span key="2">R and W in either order, then J, then L. Now put U in: it may stand anywhere after R.</span>],
    answer: r`7,\ \ 2`, verify: "7, 2",
    technique: "order the core, then slip in the free one",
    solution: (
      <>
        <p>The core has two orders: R, W, J, L and W, R, J, L. In the first, U can go to any of the 4 places after R. In the second, there are 3: <M>{r`4 + 3 = 7`}</M>.</p>
        <p>Last in each of the two core orders: 2.</p>
        <p><strong>Check:</strong> in the other five, L is last, since L or U must be: they&rsquo;re the only two without children.</p>
      </>
    ),
  },
  {
    id: "xa-12", band: 2, from: [at("search-and-reasoning/propositional-logic", "Propositional logic"), ONE],
    statement: (
      <>
        The rule is: whoever is a vip gets a discount. As a formula, that&rsquo;s &ldquo;not vip, or discount&rdquo;. The first query looks for rows that break it, the second for rows that obey it. How many rows does each one give?
        <RowTable name="T" cols="id* kind discount" rows="1 vip 10 | 2 vip 0 | 3 std 0 | 4 vip NULL | 5 NULL 0 | 6 std NULL" />
      </>
    ),
    code: `SELECT id FROM T WHERE NOT (kind <> 'vip' OR discount > 0);
SELECT id FROM T WHERE kind <> 'vip' OR discount > 0`,
    answer: r`1,\ \ 3`, verify: "1, 3",
    solution: (
      <>
        <p>Row 2 breaks the rule for certain. Rows 1, 3 and 6 obey it: 6 isn&rsquo;t a vip, so the missing discount doesn&rsquo;t matter.</p>
        <p>In row 4 the discount is unknown, and in row 5 the kind. Both conditions are unknown there, and so neither query shows them.</p>
        <p><strong>Check:</strong> <M>{r`1 + 3 = 4`}</M> of 6 rows. In logic with two values, every row would be in exactly one of the two results.</p>
      </>
    ),
  },
  {
    id: "xa-13", band: 1, from: [mf("optimising-on-an-interval", "Optimising over an interval"), at("linear-regression/a-line-by-hand", "A line by hand")],
    statement: <>The loss is <M>{r`L(w) = 2(w - 3)^2`}</M>. You start at <M>{r`w = 5`}</M> and take one step of gradient descent with the step size 0.1. Where are you? And from which step size on do the steps no longer lead to the minimum?</>,
    answer: r`4.2,\ \ 0.5`, verify: "4.2, 0.5",
    solution: (
      <>
        <p><M>{r`L'(5) = 4 \cdot 2 = 8`}</M>, so <M>{r`w = 5 - 0.8 = 4.2`}</M>. In general, a step with the size <M>η</M> multiplies the distance from 3 by <M>{r`1 - 4\eta`}</M>. That has to lie between −1 and 1, so <M>{r`\eta < 0.5`}</M>.</p>
        <p><strong>Check:</strong> at exactly 0.5, you jump from 5 to 1 and back, for ever.</p>
      </>
    ),
  },
  {
    id: "xa-14", band: 2, many: true, from: [pa("binary-search-trees", "Binary search trees"), at("perceptron-to-mlp/by-hand", "Networks by hand")],
    statement: <>You shuffle the rows of a table. All values in it are different. Which results can change?</>,
    options: opts(<>the height of a binary search tree into which the rows are inserted one after another</>, <>the least squares line</>, <>the weights at which a perceptron stops, if it goes through the rows in turn</>, <>the result of a query with <code>ORDER BY</code> on one of the columns</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: in sorted order, the tree becomes a chain. In a lucky order, it&rsquo;s flat. C: each update depends on the weights at that moment, so other orders lead to other weights, all of them separating the classes.</p>
        <p><strong>B</strong> only uses sums, and sums don&rsquo;t care about order. <strong>D</strong> sorts anyway, and there are no ties.</p>
        <p><strong>Check:</strong> whatever works through rows one after another and remembers something can depend on the order.</p>
      </>
    ),
  },
  {
    id: "xa-15", band: 2, from: [at("databases/joins-and-groups", "SQL: joins and groups"), pa("graphs-and-paths", "Graphs and paths")],
    statement: (
      <>
        Edge holds the arrows of a directed graph. How many rows does each query give?
        <RowTable name="Edge" cols="a b" rows="1 2 | 1 3 | 2 3 | 2 4 | 3 1 | 3 4" />
      </>
    ),
    code: `SELECT x.a, y.b FROM Edge x JOIN Edge y ON x.b = y.a;
SELECT DISTINCT x.a, y.b FROM Edge x JOIN Edge y ON x.b = y.a`,
    answer: r`8,\ \ 7`, verify: "8, 7",
    solution: (
      <>
        <p>Each row is a way with two arrows. Count by the node in the middle: arrows in times arrows out. Node 1: <M>{r`1 \cdot 2`}</M>, node 2: <M>{r`1 \cdot 2`}</M>, node 3: <M>{r`2 \cdot 2`}</M>, node 4: <M>{r`2 \cdot 0`}</M>. Together 8.</p>
        <p>From 1 to 4 there are two ways, over 2 and over 3. With <code>DISTINCT</code> they count once: 7.</p>
        <p><strong>Check:</strong> a join of a table with itself is matrix multiplication. The first query lists <M>{r`A^2`}</M> with repeats, and the second one asks which entries aren&rsquo;t 0.</p>
      </>
    ),
  },
  {
    id: "xa-16", band: 2, from: [mf("densities", "Density: probability as area"), at("naive-bayes/by-hand", "Naive Bayes by hand")],
    statement: <>Class A has values spread evenly from 0 to 4, class B from 3 to 8. Both classes are equally frequent. From which value on does the best classifier say B? And how often is it wrong?</>,
    answer: r`4,\ \ 0.1`, verify: "4, 0.1",
    solution: (
      <>
        <p>The densities are <M>{r`\tfrac14`}</M> and <M>{r`\tfrac15`}</M>. Between 3 and 4 both are possible, and A is more likely. So say B only from 4 on.</p>
        <p>It&rsquo;s wrong for the cases of B between 3 and 4. That&rsquo;s a fifth of B, and B is half of all: 0.1.</p>
        <p><strong>Check:</strong> with the border at 3, it would be wrong for a quarter of A: 0.125. In the middle, at 3.5: 0.1125.</p>
      </>
    ),
  },
  {
    id: "xa-17", band: 3, from: [mf("eigenvectors", "Eigenvalues and eigenvectors"), pa("graphs-and-paths", "Graphs and paths")],
    statement: <>
      <p style={{ margin: "0 0 8px" }}>Somebody walks on this graph for a very long time. At each node they choose one of its edges at random. Which share of the time are they at B? And at A?</p>
      <GraphDraw g="A-B B-C C-D B-D" at={{ A: [0, 0.6], B: [1.1, 0.6], C: [2.2, 0], D: [2.2, 1.2] }} unit={88} label="A is joined to B, B to C and D, C to D" accent={ORCHID} />
    </>,
    hints: [<span key="1">The shares don&rsquo;t change from step to step any more. That&rsquo;s an eigenvector for the eigenvalue 1. Can you guess it?</span>, <span key="2">Try shares proportional to the number of edges at a node. How much flows along each edge then?</span>],
    answer: r`\tfrac38,\ \ \tfrac18`, verify: "3/8, 1/8",
    technique: "guess the eigenvector, then test one step",
    solution: (
      <>
        <p>The nodes have 1, 3, 2 and 2 edges, 8 together. If the shares are <M>{r`\tfrac18, \tfrac38, \tfrac28, \tfrac28`}</M>, then <M>{r`\tfrac18`}</M> flows along each edge in each direction. So every node gets back as much as it gives away, and nothing changes.</p>
        <p><strong>Check:</strong> into B flow <M>{r`\tfrac18`}</M> from A, C and D each, together <M>{r`\tfrac38`}</M>. The triangle takes care that the walk doesn&rsquo;t swing back and forth for ever.</p>
      </>
    ),
  },
  {
    id: "xa-18", band: 2, from: [at("statistical-inference/what-95-means", "What 95% means"), at("evaluation/by-hand", "Metrics by hand")],
    statement: <>A classifier is right on 90% of 400 test rows. What&rsquo;s the standard error of this accuracy? And how many test rows do you need, so that the 95% interval (1.96 standard errors on each side) reaches at most 0.01 up and down, if the accuracy stays at 90%?</>,
    answer: r`0.015,\ \ 3458`, verify: "0.015, 3458",
    solution: (
      <>
        <MathBlock>{r`\sqrt{\frac{0.9 \cdot 0.1}{400}} = \frac{0.3}{20} = 0.015, \qquad n \ge \frac{1.96^2 \cdot 0.09}{0.01^2} = 3457.4.`}</MathBlock>
        <p>So 3,458 rows.</p>
        <p><strong>Check:</strong> with 400 rows, the interval runs from about 87% to 93%. A second model with 91% isn&rsquo;t clearly better on such a small test.</p>
      </>
    ),
  },
  {
    id: "xa-19", band: 2, many: true, from: [mf("basis-and-dimension", "Independence, basis and dimension"), at("regularized-regression/ridge-by-hand", "Several features and ridge, by hand")],
    statement: <>In a table with 50 rows, the third feature is always the sum of the first two. Which are true?</>,
    options: opts(<>The determinant of <M>{r`X^\top X`}</M> is 0.</>, <>Least squares has infinitely many best weight vectors.</>, <>Two best weight vectors can give different predictions for the training rows.</>, <>Ridge with a penalty above 0 has exactly one best weight vector.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>The columns are dependent, so <M>{r`X^\top X`}</M> can&rsquo;t be inverted: A. You can add any multiple of (1, 1, −1) to the weights, and nothing changes: B. Ridge prefers the shortest of them, more or less, and has only one answer: D.</p>
        <p><strong>C</strong>: the predictions are the projection of <M>{r`\mathbf y`}</M> onto the space of the columns, and there&rsquo;s only one.</p>
        <p><strong>Check:</strong> <M>{r`x_1 + x_2 - x_3 = 0`}</M> in every row. That&rsquo;s the direction in which the weights are free.</p>
      </>
    ),
  },
  {
    id: "xa-20", band: 2, from: [at("search-and-reasoning/minimax", "Minimax"), EXPECT],
    statement: <>It rains with a chance of 0.3. Taking the umbrella costs you 2, whatever happens. Getting wet costs 10. What does the better choice cost on average? And how much is a perfect weather forecast worth to you?</>,
    answer: r`2,\ \ 1.4`, verify: "2, 1.4",
    solution: (
      <>
        <p>With the umbrella 2, without it <M>{r`0.3 \cdot 10 = 3`}</M>. So take it: 2.</p>
        <p>With a forecast, you only take it when it rains: <M>{r`0.3 \cdot 2 = 0.6`}</M>. The forecast saves <M>{r`2 - 0.6 = 1.4`}</M>.</p>
        <p><strong>Check:</strong> in the tree, the chance node and your move change places. First deciding, then chance, costs 2. First chance, then deciding, costs 0.6.</p>
      </>
    ),
  },
  {
    id: "xa-21", band: 1, from: [pa("loops-and-comprehensions", "Loops, comprehensions and generators"), EVENTS],
    statement: <>What does this print? And if you throw both dice, how likely is it that <code>red</code> shows more than <code>blue</code>?</>,
    code: `red = [2, 2, 2, 5, 5, 5]
blue = [1, 1, 4, 4, 4, 4]
print(sum(r > b for r in red for b in blue))`,
    answer: r`24,\ \ \tfrac23`, verify: "24, 2/3",
    solution: (
      <>
        <p>Each comparison counts as 1 or 0. A 2 beats the two 1s: <M>{r`3 \cdot 2 = 6`}</M>. A 5 beats all six: <M>{r`3 \cdot 6 = 18`}</M>. Together 24 of 36 equally likely pairs: <M>{r`\tfrac23`}</M>.</p>
        <p><strong>Check:</strong> the means are 3.5 and 3. But the mean doesn&rsquo;t decide who wins more often. You have to count the pairs.</p>
      </>
    ),
  },
  {
    id: "xa-22", band: 2, from: [at("databases/bins-samples-and-codes", "Discretising, sampling and compressing"), mf("random-variables", "Random variables and their mass function")],
    statement: <>Letters come independently: A with <M>{r`\tfrac12`}</M>, B with <M>{r`\tfrac14`}</M>, C and D with <M>{r`\tfrac18`}</M> each. How many bits does a Huffman code need for each letter, on average? And how likely is it that a message of three letters takes exactly 3 bits?</>,
    answer: r`1.75,\ \ \tfrac18`, verify: "1.75, 1/8",
    solution: (
      <>
        <p>The code lengths are 1, 2, 3 and 3: <M>{r`\tfrac12 + \tfrac24 + \tfrac38 + \tfrac38 = 1.75`}</M>.</p>
        <p>Three letters in 3 bits: all three must be A. <M>{r`\left(\tfrac12\right)^3 = \tfrac18`}</M>.</p>
        <p><strong>Check:</strong> here, each length is exactly <M>{r`-\log_2`}</M> of the chance. So the average length is the entropy, and no code can do better.</p>
      </>
    ),
  },
  {
    id: "xa-23", band: 2, many: true, from: [mf("optimising-on-an-interval", "Optimising over an interval"), at("logistic-regression/by-hand", "Logistic regression by hand")],
    statement: <>There are several training points. Which losses are convex in the weights, so that a valley can&rsquo;t trap you above the lowest value?</>,
    options: opts(<>the squared error of <M>{r`\hat y = wx`}</M>, as a function of <M>w</M></>, <>the absolute error of <M>{r`\hat y = wx`}</M>, as a function of <M>w</M></>, <>the log loss of <M>{r`\sigma(wx)`}</M>, as a function of <M>w</M></>, <>the squared error of <M>{r`\hat y = v \cdot wx`}</M>, as a function of <M>v</M> and <M>w</M> together</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A is a parabola for each point, B a V, and C a curve that only bends upwards. Sums of convex functions are convex.</p>
        <p><strong>D</strong>: if <M>{r`v = w = 1`}</M> is perfect, so is <M>{r`v = w = -1`}</M>. Halfway between them, at 0, the loss is higher. A convex function can&rsquo;t do that.</p>
        <p><strong>Check:</strong> D is the smallest network with a hidden unit. One more layer, and the bowl is gone.</p>
      </>
    ),
  },
  {
    id: "xa-24", band: 1, from: [at("databases/indexes", "Indexes"), EVENTS],
    statement: <>A table has a million rows. One in 50 customers lives in Goa, and one in 20 is a student. A database guesses that the two are independent. How many rows does it expect for <code>town = &#39;Goa&#39; AND student = 1</code>? And how many are there at most, whatever the connection is?</>,
    answer: r`1000,\ \ 20000`, verify: "1000, 20000",
    solution: (
      <>
        <MathBlock>{r`10^6 \cdot \tfrac1{50} \cdot \tfrac1{20} = 1000, \qquad 10^6 \cdot \min\left(\tfrac1{50}, \tfrac1{20}\right) = 20{,}000.`}</MathBlock>
        <p>The most is reached when everybody in Goa is a student.</p>
        <p><strong>Check:</strong> that matters. For 1,000 scattered rows, an index is fine. For 20,000, reading the whole table may be faster. A wrong guess about independence leads to a slow plan.</p>
      </>
    ),
  },
  {
    id: "xa-25", band: 3, from: [EVENTS, at("search-and-reasoning/independence-from-a-graph", "Reading independence from a graph")],
    statement: (
      <>
        Two doctors and their operations. Overall, which share of Dr Rao&rsquo;s was successful? And of Dr Sen&rsquo;s? In how many of the two kinds of case does Dr Rao have the higher share?
        <RowTable name="Operations" cols="doctor case done successful" rows="Rao easy 10 8 | Rao hard 90 18 | Sen easy 90 63 | Sen hard 10 1" />
      </>
    ),
    hints: [<span key="1">For the first two, add up the counts. Don&rsquo;t average the shares.</span>, <span key="2">Then compare within the easy cases, and within the hard ones. Do the answers fit together?</span>],
    answer: r`0.26,\ \ 0.64,\ \ 2`, verify: "0.26, 0.64, 2",
    technique: "compare within the groups when a third thing drives both",
    solution: (
      <>
        <p>Overall: <M>{r`\tfrac{26}{100}`}</M> against <M>{r`\tfrac{64}{100}`}</M>. Easy cases: 80% against 70%. Hard ones: 20% against 10%. Dr Rao is better in both kinds, and looks much worse overall.</p>
        <p>The kind of case drives both: who gets the patient, and how it ends. As a graph, it&rsquo;s a fork. As long as you don&rsquo;t look at it, it connects the doctor with the result.</p>
        <p><strong>Check:</strong> the overall share is a weighted mean, and the weights differ: Rao&rsquo;s is close to 20%, and Sen&rsquo;s close to 70%.</p>
      </>
    ),
  },
];
