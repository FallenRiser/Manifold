import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Give every <strong>pair</strong> of keys a counter that’s 1 if the two land in the same slot, and 0 otherwise. The mean of a counter is the chance of a collision. And means simply <strong>add up</strong>, whether the pairs are independent or not.</>}
        steps={[
          { do: <>Two keys land in the same slot with</>, math: r`\frac{1}{90}` },
          { do: <>Pairs of 10 keys, and of 20.</>, math: r`\binom{10}{2} = 45, \qquad \binom{20}{2} = 190` },
          { do: <>Multiply the number of pairs by the chance of each.</>, math: r`\frac{45}{90} = \frac12, \qquad \frac{190}{90} = \frac{19}{9}` },
        ]}
        check={<>Twice as many keys make about four times as many collisions, because the number of pairs grows like the square. That’s why hash tables get slow so suddenly when they fill up.</>}
      />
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
      <Solve
        idea={<>In the matrix power <M>{r`A^k`}</M>, the entry in row P and column S counts the <strong>walks</strong> with <M>{r`k`}</M> steps from P to S. The trace adds up the diagonal: walks that come back to their start.</>}
        steps={[
          { do: <>A closed walk with 3 steps goes round a triangle. Each triangle gives one for each starting point and direction.</>, math: r`3 \cdot 2 = 6` },
          { do: <>The triangles are PQR and QRS.</>, math: r`2 \cdot 6 = 12` },
          { do: <>From P to S in two steps: over Q, or over R.</>, math: r`2` },
        ]}
        check={<>The trace of <M>{r`A^2`}</M> counts walks there and back. Each of the 5 edges gives two of them (one from each end): 10. That’s also the sum of all degrees: <M>{r`2 + 3 + 3 + 2 = 10`}</M>.</>}
      />
    ),
  },
  {
    id: "xa-3", band: 2, many: true, from: [EVENTS, at("search-and-reasoning/models-and-entailment", "Models and entailment")],
    statement: <><Fo>{"P"}</Fo> and <Fo>{"Q"}</Fo> are statements about a random experiment, both with a chance above 0 and below 1. In every possible outcome, <Fo>{"P -> Q"}</Fo> is true. Which are certain?</>,
    options: opts(<>The chance of P is at most the chance of Q.</>, <M>{r`P(Q \mid P) = 1`}</M>, <>Seeing Q makes P more likely.</>, <>P and Q are independent.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>“<Fo>{"P -> Q"}</Fo> is true in every outcome” means: whenever P happens, Q happens. As sets, P lies <strong>inside</strong> Q. Draw a small circle in a large one, and read off the rest.</>}
        choices={[
          <>Whenever <M>{r`P`}</M> is true, <M>{r`Q`}</M> is too. So the outcomes of <M>{r`P`}</M> lie inside those of <M>{r`Q`}</M>, and the smaller circle can’t have the larger chance.</>,
          <>In every outcome where <M>{r`P`}</M> is true, <M>{r`Q`}</M> is true as well. So if you already know that <M>{r`P`}</M> happened, <M>{r`Q`}</M> is certain.</>,
          <><M>{r`P(P \mid Q) = \frac{P(P)}{P(Q)}`}</M>, and dividing by a number below 1 makes it larger.</>,
          <>Independent would mean <M>{r`P(Q \mid P) = P(Q)`}</M>. But one is 1, and the other is below 1.</>,
        ]}
        right="A, B, C"
        check={<>Take “it’s a six” for P and “it’s even” for Q. <M>{r`\frac16 \le \frac12`}</M>. After a six it’s certainly even. And after hearing “even” the six has <M>{r`\frac13`}</M> in place of <M>{r`\frac16`}</M>.</>}
      />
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
      <Solve
        idea={<><code>AVG</code> skips the NULL, so there are four values. The query is the shortcut for the variance: <strong>mean of the squares minus square of the mean</strong>. It divides by <M>{r`n`}</M>. The sample variance divides the same sum by <M>{r`n - 1`}</M>.</>}
        steps={[
          { do: <>The values are 2, 4, 4 and 6. Mean of the squares.</>, math: r`\frac{4 + 16 + 16 + 36}{4} = 18` },
          { do: <>The mean is 4. Subtract its square.</>, math: r`18 - 16 = 2` },
          { do: <>The sum of the squared distances is <M>{r`4 \cdot 2 = 8`}</M>. Divide by <M>{r`4 - 1`}</M>.</>, math: r`\frac83 \approx 2.67` },
        ]}
        check={<>The distances from 4 are −2, 0, 0 and 2. Their squares add up to 8. Both ways agree. The sample variance is always the larger one.</>}
      />
    ),
  },
  {
    id: "xa-5", band: 2, from: [mf("integrals", "Integrals you need for probability"), at("evaluation/by-hand", "Metrics by hand")],
    statement: <>The ROC curve of a model is <M>{r`y = \sqrt x`}</M>, with the false positive rate <M>x</M> and the recall <M>y</M>. What&rsquo;s the area under it? And at which false positive rate is the lead of the recall over the false positive rate, <M>{r`y - x`}</M>, largest?</>,
    answer: r`\tfrac23,\ \ \tfrac14`, verify: "2/3, 1/4",
    solution: (
      <Solve
        idea={<>The area under a curve is an <strong>integral</strong>. The lead <M>{r`y - x = \sqrt x - x`}</M> is largest where its derivative is 0.</>}
        steps={[
          { do: <>The area under the curve is its integral from 0 to 1.</>, math: r`\int_0^1 x^{1/2}\,dx = \left[ \frac23 x^{3/2} \right]_0^1 = \frac23` },
          { do: <>The derivative of the lead.</>, math: r`\frac{1}{2\sqrt x} - 1 = 0 \quad\Rightarrow\quad \sqrt x = \frac12 \quad\Rightarrow\quad x = \frac14` },
        ]}
        check={<>At <M>{r`x = \frac14`}</M> the recall is <M>{r`\frac12`}</M>, so the lead is <M>{r`\frac14`}</M>. Next to it: at 0.16 the lead is <M>{r`0.4 - 0.16 = 0.24`}</M>, at 0.36 it’s <M>{r`0.6 - 0.36 = 0.24`}</M>. Both are smaller, so it’s really a maximum. And an area of <M>{r`\frac23`}</M> lies between guessing (0.5) and perfect (1).</>}
      />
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
      <Solve
        idea={<><code>power(M, n)</code> computes <M>{r`M^n`}</M> by <strong>halving</strong> <M>{r`n`}</M>: first <M>{r`M^{n/2}`}</M>, then square it, and for an odd <M>{r`n`}</M> multiply by <M>{r`M`}</M> once more. And the powers of this particular matrix hold the Fibonacci numbers.</>}
        steps={[
          { do: <>Work out the first powers, and look for a pattern.</>, math: r`M^2 = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}, \qquad M^3 = \begin{pmatrix} 3 & 2 \\ 2 & 1 \end{pmatrix}` },
          { do: <>Top right in <M>{r`M^n`}</M> stands the <M>{r`n`}</M>-th Fibonacci number: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.</>, math: r`55` },
          { do: <>Now the calls of <code>mul</code>. Go through <M>{r`n`}</M>.</>, why: <><RowTable cols="n odd squaring extra" rows="10 no 1 0 | 5 yes 1 1 | 2 no 1 0 | 1 yes 1 1 | 0 - 0 0" /><MathBlock tight>{r`4 + 2 = 6`}</MathBlock></> },
        ]}
        check={<>Even at <M>{r`n = 1`}</M> it squares once: the identity matrix from <M>{r`n = 0`}</M>. Multiplying one after another would take 9. For <M>{r`n = 1000`}</M> it’s 999 against 16.</>}
      />
    ),
  },
  {
    id: "xa-7", band: 1, from: [mf("maxima-and-minima", "Maxima and minima"), at("statistical-inference/estimators-and-bias", "Estimators and bias")],
    statement: <>A coin shows heads 7 times in 10 throws. For which chance <M>p</M> of heads was that most likely? And four waiting times add up to 20 minutes. If their density is <M>{r`\lambda e^{-\lambda t}`}</M> each, which <M>λ</M> makes them most likely?</>,
    answer: r`0.7,\ \ 0.2`, verify: "0.7, 0.2",
    solution: (
      <Solve
        idea={<><strong>Maximum likelihood</strong>: which value makes the data most likely? Write down the chance of the data, take the <strong>logarithm</strong> (products become sums), and set the derivative to 0.</>}
        steps={[
          { do: <>The coin: the chance is proportional to <M>{r`p^7(1 - p)^3`}</M>. The logarithm is <M>{r`7\log p + 3\log(1 - p)`}</M>.</>, math: r`\frac7p - \frac{3}{1 - p} = 0 \quad\Rightarrow\quad 7(1 - p) = 3p \quad\Rightarrow\quad p = 0.7` },
          { do: <>The waiting times: the product is <M>{r`\lambda^4 e^{-20\lambda}`}</M>. The logarithm is <M>{r`4\log\lambda - 20\lambda`}</M>.</>, math: r`\frac4\lambda - 20 = 0 \quad\Rightarrow\quad \lambda = 0.2` },
        ]}
        check={<>0.7 is simply the share of heads. And <M>{r`1/\lambda = 5`}</M> minutes is the mean waiting time, <M>{r`20/4`}</M>. The most likely value is the one you’d have guessed.</>}
      />
    ),
  },
  {
    id: "xa-8", band: 2, many: true, from: [at("databases/functional-dependencies", "Functional dependencies"), at("decision-trees/by-hand", "Decision trees by hand")],
    statement: <>In a table, the dependency X → Y holds. Both columns have at least two different values. Which are certain, for the rows of this table?</>,
    options: opts(<>If you split the rows by X, with one group for each value, every group is pure in Y.</>, <>The information gain of this split about Y is the whole entropy of Y.</>, <>X has at least as many different values as Y.</>, <>If you split the rows by Y, every group is pure in X.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>X → Y means: rows with the same X have the same Y. So if you group the rows by X, each group has only <strong>one</strong> value of Y. That’s a pure group, with entropy 0.</>}
        choices={[
          <>The dependency says that rows with the same X have the same Y. Each group holds the rows with one value of X. So it holds only one value of Y, and it’s pure.</>,
          <>No entropy is left in pure groups. So the gain is all there was.</>,
          <>Each value of X belongs to one value of Y, and every value of Y has to be reached. So there can’t be fewer Xs.</>,
          <>That would be Y → X. Two towns can lie in the same country.</>,
        ]}
        right="A, B, C"
        check={<>Something to be careful about: a <strong>key</strong> determines everything, so splitting by it gives the largest gain of all. But it has only learnt the rows by heart, and it’s useless for new ones.</>}
      />
    ),
  },
  {
    id: "xa-9", band: 3, from: [pa("quicksort", "Quicksort"), EVENTS],
    statement: <>Quicksort sorts ten different numbers, and picks every pivot at random. How likely is it that the smallest and the largest number are compared directly? And the third smallest and the fifth smallest?</>,
    hints: [<span key="1">Two numbers are only compared when one of them is the pivot. When do they get separated without a comparison?</span>, <span key="2">When a number <em>between</em> them becomes a pivot first. So it depends on who comes first among the two and all numbers between them.</span>],
    answer: r`\tfrac15,\ \ \tfrac23`, verify: "1/5, 2/3",
    technique: "ask who's chosen first among the ones that matter",
    solution: (
      <Solve
        idea={<>Two numbers are compared only if one of them is chosen as pivot while they’re still <strong>together</strong>. They’re separated as soon as a number <strong>between</strong> them is the pivot. Numbers outside don’t matter. So look only at the two and those in between.</>}
        steps={[
          { do: <>Smallest and largest: all ten numbers matter, and 2 of them lead to the comparison.</>, math: r`\frac{2}{10} = \frac15` },
          { do: <>Third and fifth: only the third, fourth and fifth matter.</>, math: r`\frac23` },
        ]}
        check={<>Neighbours in the sorted order are always compared: <M>{r`\frac22 = 1`}</M>. Nobody stands between them who could separate them. In general it’s <M>{r`\frac{2}{j - i + 1}`}</M> for the <M>{r`i`}</M>-th and the <M>{r`j`}</M>-th.</>}
      />
    ),
  },
  {
    id: "xa-10", band: 2, from: [mf("projections", "Projections"), at("linear-regression/a-line-by-hand", "A line by hand")],
    statement: <>A line is fitted by least squares to (0, 1), (1, 0) and (2, 5). What&rsquo;s the squared length of the vector of residuals? And of the vector of predictions?</>,
    answer: r`6,\ \ 20`, verify: "6, 20",
    solution: (
      <Solve
        idea={<>Fit the line by the formulas, then work out predictions and residuals. The squared <strong>length</strong> of a vector is the sum of its squares. And least squares is a projection, so Pythagoras must hold.</>}
        steps={[
          { do: <>The means are <M>{r`\bar x = 1`}</M> and <M>{r`\bar y = 2`}</M>. The slope.</>, math: r`\frac{(-1)(-1) + 0 \cdot (-2) + 1 \cdot 3}{1 + 0 + 1} = \frac42 = 2` },
          { do: <>The line passes through the point of means. That gives the intercept.</>, math: r`2 - 2 \cdot 1 = 0` },
          { do: <>Predictions and residuals.</>, math: r`(0, 2, 4), \qquad (1, -2, 1)` },
          { do: <>The squared lengths of the residuals and of the predictions.</>, math: r`1 + 4 + 1 = 6, \qquad 0 + 4 + 16 = 20` },
        ]}
        check={<>The targets have <M>{r`1 + 0 + 25 = 26`}</M>, and <M>{r`6 + 20 = 26`}</M>. That’s Pythagoras: the residuals stand at a right angle to the predictions. Here: <M>{r`1 \cdot 0 - 2 \cdot 2 + 1 \cdot 4 = 0`}</M>.</>}
      />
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
      <Solve
        idea={<>An order in which every variable comes after its parents is a <strong>topological order</strong>. First order the core R, W, J, L. Then count the places for U, which only has to come after R.</>}
        steps={[
          { do: <>The core: R and W in either order, then J, then L.</>, math: r`R, W, J, L \qquad \text{and} \qquad W, R, J, L` },
          { do: <>In the first, U can go to any of the 4 places after R. In the second there are 3.</>, math: r`4 + 3 = 7` },
          { do: <>U last: once for each core order.</>, math: r`2` },
        ]}
        check={<>In the other five, L is last. That must be so, because U and L are the only variables without children, and only such a one can stand at the end.</>}
      />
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
      <Solve
        idea={<>In SQL a condition can be true, false or <strong>unknown</strong>, and <code>WHERE</code> keeps only true. The first query asks where the rule is false for certain, the second where it’s true for certain. Go through the rows.</>}
        steps={[
          { do: <>Row by row, with ? for unknown.</>, why: <><RowTable cols="id first second either" rows="1 no yes yes | 2 no no no | 3 yes no yes | 4 no ? ? | 5 ? no ? | 6 yes ? yes" />“first” is “not a vip”, “second” is “discount above 0”.</> },
          { do: <>The rule is broken for certain: row 2.</>, math: r`1` },
          { do: <>It’s obeyed for certain: rows 1, 3 and 6.</>, math: r`3` },
        ]}
        check={<>Rows 4 and 5 appear in neither result: <M>{r`1 + 3 = 4`}</M> of 6. In a logic with two values, every row would be in exactly one of the two. And row 6 is fine: they aren’t a vip, so the missing discount doesn’t matter.</>}
      />
    ),
  },
  {
    id: "xa-13", band: 1, from: [mf("optimising-on-an-interval", "Optimising over an interval"), at("linear-regression/a-line-by-hand", "A line by hand")],
    statement: <>The loss is <M>{r`L(w) = 2(w - 3)^2`}</M>. You start at <M>{r`w = 5`}</M> and take one step of gradient descent with the step size 0.1. Where are you? And from which step size on do the steps no longer lead to the minimum?</>,
    answer: r`4.2,\ \ 0.5`, verify: "4.2, 0.5",
    solution: (
      <Solve
        idea={<>One step of <strong>gradient descent</strong>: new place = old place − step size · slope. For a parabola, each step multiplies the distance from the minimum by a fixed factor. It works as long as that factor lies between −1 and 1.</>}
        steps={[
          { do: <>First the slope of the loss at the starting point.</>, math: r`L'(w) = 4(w - 3), \qquad L'(5) = 8` },
          { do: <>Go against the slope, with the step size 0.1.</>, math: r`5 - 0.1 \cdot 8 = 4.2` },
          { do: <>In general, the distance <M>{r`w - 3`}</M> becomes</>, math: r`(w - 3) - \eta \cdot 4(w - 3) = (1 - 4\eta)(w - 3)` },
          { do: <>If the factor reaches <M>{r`-1`}</M>, the step only jumps to the other side, just as far away.</>, math: r`1 - 4\eta = -1 \quad\Rightarrow\quad \eta = 0.5` },
        ]}
        check={<>At exactly 0.5 you jump from 5 to <M>{r`5 - 4 = 1`}</M>, and from 1 back to 5, for ever. Above 0.5 the jumps get larger each time. The curvature is 4, and the limit is 2 divided by the curvature.</>}
      />
    ),
  },
  {
    id: "xa-14", band: 2, many: true, from: [pa("binary-search-trees", "Binary search trees"), at("perceptron-to-mlp/by-hand", "Networks by hand")],
    statement: <>You shuffle the rows of a table. All values in it are different. Which results can change?</>,
    options: opts(<>the height of a binary search tree into which the rows are inserted one after another</>, <>the least squares line</>, <>the weights at which a perceptron stops, if it goes through the rows in turn</>, <>the result of a query with <code>ORDER BY</code> on one of the columns</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Ask of each method: does it work through the rows <strong>one after another</strong> and remember something? Then the order can matter. Or does it only use sums, or sort anyway? Then it can’t.</>}
        choices={[
          <>In sorted order the tree becomes a chain. In a lucky order it’s flat.</>,
          <>It only uses sums, and a sum doesn’t care about the order.</>,
          <>Each update depends on the weights at that moment. Other orders lead to other weights, all of them separating the classes.</>,
          <>The database sorts the whole result at the end, whatever order the rows had before. The column has no equal values, so there’s only one possible order.</>,
        ]}
        right="A, C"
        check={<>If there were ties, D could change: <code>ORDER BY</code> says nothing about the order of equal values. That’s why the question says that all values are different.</>}
      />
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
      <Solve
        idea={<>Joining the table with itself on “end of the first = start of the second” gives all <strong>ways with two arrows</strong>. Count them by the node in the middle: arrows in times arrows out.</>}
        steps={[
          { do: <>Go through the middle nodes.</>, why: <><RowTable cols="middle in out ways" rows="1 1 2 2 | 2 1 2 2 | 3 2 2 4 | 4 2 0 0" /><MathBlock tight>{r`2 + 2 + 4 + 0 = 8`}</MathBlock></> },
          { do: <>Now the pairs of start and end: which come up twice? From 1 to 4 there are two ways, over 2 and over 3.</>, math: r`8 - 1 = 7` },
        ]}
        check={<>Write them out: 1-3, 1-4 (over 2), 1-1, 1-4 (over 3), 2-1, 2-4, 3-2, 3-3. Eight, and 1-4 stands there twice. That’s matrix multiplication: the first query lists <M>{r`A^2`}</M> with repeats, the second asks which entries aren’t 0.</>}
      />
    ),
  },
  {
    id: "xa-16", band: 2, from: [mf("densities", "Density: probability as area"), at("naive-bayes/by-hand", "Naive Bayes by hand")],
    statement: <>Class A has values spread evenly from 0 to 4, class B from 3 to 8. Both classes are equally frequent. From which value on does the best classifier say B? And how often is it wrong?</>,
    answer: r`4,\ \ 0.1`, verify: "4, 0.1",
    solution: (
      <Solve
        idea={<>The best classifier chooses at every value the class that’s <strong>more likely</strong> there. Both classes are equally frequent, so compare the heights of the two densities. It’s wrong where the other class appears anyway.</>}
        steps={[
          { do: <>The heights: A is spread over a length of 4, B over 5.</>, math: r`\frac14 \qquad \text{and} \qquad \frac15` },
          { do: <>Between 3 and 4 both are possible, and A is higher. So say B only from</>, math: r`4` },
          { do: <>It’s wrong for the Bs between 3 and 4. That’s a fifth of B, and B is half of all.</>, math: r`\frac12 \cdot \frac15 = 0.1` },
        ]}
        check={<>Try other borders. At 3 it’s wrong for a quarter of A: <M>{r`\frac12 \cdot \frac14 = 0.125`}</M>. At 3.5 it’s <M>{r`0.0625 + 0.05 = 0.1125`}</M>. Both are worse than 0.1.</>}
      />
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
      <Solve
        idea={<>In the long run the shares don’t change any more. On a graph without arrows there’s a simple rule: the share of a node is proportional to its number of <strong>edges</strong>. Then the same amount flows along every edge in both directions.</>}
        steps={[
          { do: <>Count the edges at each node. Every edge has two ends, so together they make twice their number.</>, math: r`A: 1, \quad B: 3, \quad C: 2, \quad D: 2 \qquad \text{together } 8` },
          { do: <>In the long run, the time at a node goes with the number of its edges.</>, math: r`\frac38, \qquad \frac18` },
        ]}
        check={<>Test that nothing changes. Into B flow: all of A, <M>{r`\frac18`}</M>; half of C, <M>{r`\frac18`}</M>; half of D, <M>{r`\frac18`}</M>. Together <M>{r`\frac38`}</M>, just what’s there. The triangle takes care that the walk doesn’t swing back and forth for ever.</>}
      />
    ),
  },
  {
    id: "xa-18", band: 2, from: [at("statistical-inference/what-95-means", "What 95% means"), at("evaluation/by-hand", "Metrics by hand")],
    statement: <>A classifier is right on 90% of 400 test rows. What&rsquo;s the standard error of this accuracy? And how many test rows do you need, so that the 95% interval (1.96 standard errors on each side) reaches at most 0.01 up and down, if the accuracy stays at 90%?</>,
    answer: r`0.015,\ \ 3458`, verify: "0.015, 3458",
    solution: (
      <Solve
        idea={<>An accuracy is a <strong>share</strong> of independent test rows. So its standard error is <M>{r`\sqrt{p(1 - p)/n}`}</M>. For the second question set 1.96 standard errors equal to 0.01 and solve for <M>{r`n`}</M>.</>}
        steps={[
          { do: <>The standard error of a share is <M>{r`\sqrt{\frac{p(1 - p)}{n}}`}</M>. Put in 400 rows.</>, math: r`\sqrt{\frac{0.9 \cdot 0.1}{400}} = \frac{0.3}{20} = 0.015` },
          { do: <>The condition, and solve it.</>, math: r`1.96 \cdot \sqrt{\frac{0.09}{n}} \le 0.01 \quad\Rightarrow\quad n \ge \frac{1.96^2 \cdot 0.09}{0.01^2} \approx 3457.4` },
          { do: <>The number must be whole, and enough. So round up.</>, math: r`3458` },
        ]}
        check={<>With 400 rows the interval runs from about 87% to 93%. So a second model with 91% isn’t clearly better on such a small test. For half the width you’d need four times as many rows.</>}
      />
    ),
  },
  {
    id: "xa-19", band: 2, many: true, from: [mf("basis-and-dimension", "Independence, basis and dimension"), at("regularized-regression/ridge-by-hand", "Several features and ridge, by hand")],
    statement: <>In a table with 50 rows, the third feature is always the sum of the first two. Which are true?</>,
    options: opts(<>The determinant of <M>{r`X^\top X`}</M> is 0.</>, <>Least squares has infinitely many best weight vectors.</>, <>Two best weight vectors can give different predictions for the training rows.</>, <>Ridge with a penalty above 0 has exactly one best weight vector.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The third column is the sum of the first two. So the columns are <strong>dependent</strong>: there’s a direction, (1, 1, −1), in which you can change the weights without changing any prediction. Everything follows from that.</>}
        choices={[
          <>Dependent columns make <M>{r`X^\top X`}</M> impossible to invert, so its determinant is 0.</>,
          <>Add any multiple of (1, 1, −1) to the best weights, and nothing changes.</>,
          <>The predictions are the projection of the targets onto the space of the columns, and there’s only one.</>,
          <>Ridge also wants the weights small. Among all those equal ones, that picks a single one.</>,
        ]}
        right="A, B, D"
        check={<>Test the direction: <M>{r`1 \cdot x_1 + 1 \cdot x_2 - 1 \cdot x_3 = 0`}</M> in every row. So the weights (2, 3, 0) and (3, 4, −1) give the same predictions.</>}
      />
    ),
  },
  {
    id: "xa-20", band: 2, from: [at("search-and-reasoning/minimax", "Minimax"), EXPECT],
    statement: <>It rains with a chance of 0.3. Taking the umbrella costs you 2, whatever happens. Getting wet costs 10. What does the better choice cost on average? And how much is a perfect weather forecast worth to you?</>,
    answer: r`2,\ \ 1.4`, verify: "2, 1.4",
    solution: (
      <Solve
        idea={<>Without a forecast you decide first, and then chance decides. Compare the average costs. With a forecast it’s the other way round: first you learn the weather, then you decide. The difference is what the forecast is worth.</>}
        steps={[
          { do: <>With the umbrella 2, whatever happens. Without it on average</>, math: r`0.3 \cdot 10 = 3` },
          { do: <>Take the cheaper of the two. On average it costs</>, math: r`2` },
          { do: <>With a forecast you take it only when it rains.</>, math: r`0.3 \cdot 2 + 0.7 \cdot 0 = 0.6` },
          { do: <>The forecast is worth the difference between the two.</>, math: r`2 - 0.6 = 1.4` },
        ]}
        check={<>A forecast can never be worth less than 0: at worst you ignore it. In the game tree, your move and the chance node have simply changed places. That’s the whole value of information.</>}
      />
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
      <Solve
        idea={<>The code compares every red face with every blue face. <code>{"r > b"}</code> counts as 1 or 0. So the sum is the number of <strong>pairs</strong> in which red is higher. All 36 pairs are equally likely.</>}
        steps={[
          { do: <>A red 2 beats only the 1s. There are three 2s and two 1s.</>, math: r`3 \cdot 2 = 6` },
          { do: <>A red 5 beats all six blue faces.</>, math: r`3 \cdot 6 = 18` },
          { do: <>Together, and as a chance.</>, math: r`6 + 18 = 24, \qquad \frac{24}{36} = \frac23` },
        ]}
        check={<>The means are 3.5 for red and 3 for blue, close together. The mean doesn’t decide who wins more often, you have to count pairs. There are even three dice of which each beats the next one round the circle.</>}
      />
    ),
  },
  {
    id: "xa-22", band: 2, from: [at("databases/bins-samples-and-codes", "Discretising, sampling and compressing"), mf("random-variables", "Random variables and their mass function")],
    statement: <>Letters come independently: A with <M>{r`\tfrac12`}</M>, B with <M>{r`\tfrac14`}</M>, C and D with <M>{r`\tfrac18`}</M> each. How many bits does a Huffman code need for each letter, on average? And how likely is it that a message of three letters takes exactly 3 bits?</>,
    answer: r`1.75,\ \ \tfrac18`, verify: "1.75, 1/8",
    solution: (
      <Solve
        idea={<>Huffman gives frequent letters short words. When all chances are <M>{r`\frac12, \frac14, \frac18`}</M> and so on, the lengths are exactly 1, 2, 3. The average length weights each length with its chance.</>}
        steps={[
          { do: <>The lengths are 1, 2, 3 and 3.</>, math: r`\frac12 \cdot 1 + \frac14 \cdot 2 + \frac18 \cdot 3 + \frac18 \cdot 3 = 1.75` },
          { do: <>Three letters in only 3 bits: each must have a 1-bit word, so all are A.</>, math: r`\left(\frac12\right)^3 = \frac18` },
        ]}
        check={<>Each length here is exactly <M>{r`\log_2`}</M> of one over the chance. So the average length is the <strong>entropy</strong>, and no code can do better. With 2 bits for every letter it would be 2.</>}
      />
    ),
  },
  {
    id: "xa-23", band: 2, many: true, from: [mf("optimising-on-an-interval", "Optimising over an interval"), at("logistic-regression/by-hand", "Logistic regression by hand")],
    statement: <>There are several training points. Which losses are convex in the weights, so that a valley can&rsquo;t trap you above the lowest value?</>,
    options: opts(<>the squared error of <M>{r`\hat y = wx`}</M>, as a function of <M>w</M></>, <>the absolute error of <M>{r`\hat y = wx`}</M>, as a function of <M>w</M></>, <>the log loss of <M>{r`\sigma(wx)`}</M>, as a function of <M>w</M></>, <>the squared error of <M>{r`\hat y = v \cdot wx`}</M>, as a function of <M>v</M> and <M>w</M> together</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A function is <strong>convex</strong> if it only bends upwards, like a bowl. Sums of convex functions are convex, so look at a single training point. For the product of two weights, look for two equally good solutions and test the middle.</>}
        choices={[
          <>For each point, <M>{r`(y - wx)^2`}</M> is a parabola in <M>{r`w`}</M> that opens upwards. A sum of such parabolas is again a bowl with one valley.</>,
          <>For each point, <M>{r`|y - wx|`}</M> is a V in <M>{r`w`}</M>, and a V is convex. A sum of convex functions is convex, so there’s only one valley, perhaps with a flat bottom.</>,
          <>A curve that flattens to one side and only bends upwards.</>,
          <>If <M>{r`v = w = 1`}</M> is perfect, so is <M>{r`v = w = -1`}</M>. Halfway between, at 0 and 0, the prediction is 0 and the loss is higher. A convex function can’t rise between two lowest points.</>,
        ]}
        right="A, B, C"
        check={<>D is the smallest network with a hidden unit: one more layer, and the bowl is gone. That’s why training neural networks is harder than fitting a line.</>}
      />
    ),
  },
  {
    id: "xa-24", band: 1, from: [at("databases/indexes", "Indexes"), EVENTS],
    statement: <>A table has a million rows. One in 50 customers lives in Goa, and one in 20 is a student. A database guesses that the two are independent. How many rows does it expect for <code>town = &#39;Goa&#39; AND student = 1</code>? And how many are there at most, whatever the connection is?</>,
    answer: r`1000,\ \ 20000`, verify: "1000, 20000",
    solution: (
      <Solve
        idea={<>If two conditions are <strong>independent</strong>, their shares multiply. In truth they may hang together. The largest possible overlap is the smaller of the two groups, lying completely inside the larger one.</>}
        steps={[
          { do: <>If the two are independent, the shares multiply. That’s how the database guesses.</>, math: r`10^6 \cdot \frac{1}{50} \cdot \frac{1}{20} = 1000` },
          { do: <>The groups have 20,000 and 50,000 rows. At most all of the smaller one.</>, math: r`10^6 \cdot \frac{1}{50} = 20000` },
        ]}
        check={<>The difference matters: for 1,000 scattered rows an index is fine, for 20,000 reading the whole table may be faster. A wrong guess about independence leads to a slow plan. If Goa were a university town, that’s just what would happen.</>}
      />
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
      <Solve
        idea={<>Work out the shares overall and separately for each kind of case. If the kind of case influences <strong>both</strong> who operates and how it ends, the overall numbers can mislead. That’s Simpson’s paradox.</>}
        steps={[
          { do: <>Overall: all successes, divided by all operations.</>, math: r`\frac{8 + 18}{100} = 0.26, \qquad \frac{63 + 1}{100} = 0.64` },
          { do: <>Now separately for the easy and for the hard cases.</>, why: <><RowTable cols="case Rao Sen better" rows="easy 80% 70% Rao | hard 20% 10% Rao" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>How can that be? Dr Rao does 90 hard operations, Dr Sen only 10. The overall share is a weighted mean, and the weights differ. As a graph it’s a fork: the kind of case points at the doctor and at the result. As long as you don’t look at it, it connects the two.</>}
      />
    ),
  },
];
