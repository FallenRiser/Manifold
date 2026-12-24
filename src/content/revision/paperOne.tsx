import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Alg, Fds, RowTable, Tables } from "@/components/dbDraw";
import { GraphDraw } from "@/components/drawings";
import { Fo } from "@/components/logicDraw";
import { NetDraw } from "@/components/netDraw";
import type { PaperQuestion } from "@/lib/paper";
import { P } from "./pages";

// Timed paper one. The place in the list decides the marks (lib/paper.ts): 1 to 5 and 11 to 35 carry one, the rest two.
// Inside each stretch: one right choice, then several, then numbers. Recomputed in scripts/alg_cases/paper1.py.
const r = String.raw;
const LIME = "var(--c-fundamentals)";

export const PAPER_ONE: PaperQuestion[] = [
  // ---- aptitude: 5 with one mark, 5 with two
  {
    id: "p1-1", part: "aptitude",
    statement: <>Which word fits? <em>The report was so ______ that even its critics had nothing to add.</em></>,
    options: opts("exhaustive", "exhausting", "exhausted", "exhaustible"),
    verify: "A",
    solution: <p><em>Exhaustive</em> means that nothing was left out. <em>Exhausting</em> means tiring, <em>exhausted</em> means tired, and <em>exhaustible</em> means that it can run out. <strong>Check:</strong> &ldquo;nothing to add&rdquo; is the clue. It asks for a word about completeness, not about effort.</p>,
  },
  {
    id: "p1-2", part: "aptitude",
    statement: <>A shop raises a price by 20% and then takes 15% off the new price. Now it costs ₹612. What did it cost at first?</>,
    options: opts("₹580", "₹583", "₹600", "₹643"),
    verify: "C",
    solution: <p>The two changes multiply: <M>{r`1.2 \cdot 0.85 = 1.02`}</M>. So <M>{r`612 / 1.02 = 600`}</M>. <strong>Check:</strong> 600 goes up to 720, and 15% of that is 108. The rest is 612. Adding the percentages (+20 − 15 = +5) leads to the wrong answer 583.</p>,
  },
  {
    id: "p1-3", part: "aptitude",
    statement: <>In a village, all bakers are cyclists. Some cyclists are singers. No singer is a teacher. What follows for certain?</>,
    options: opts("Some bakers are singers.", "No baker is a teacher.", "Some teachers are cyclists.", "Some cyclists aren’t teachers."),
    verify: "D",
    solution: <p>Take the cyclists who sing. There are some, and none of them is a teacher. That&rsquo;s D. For the others, nothing connects the two groups: the singing cyclists may all be non-bakers, and a baker may well be a teacher. <strong>Check:</strong> to refute an answer, one possible village is enough. One baker who cycles and teaches, and one singer who cycles, refute A and B.</p>,
  },
  {
    id: "p1-4", part: "aptitude",
    statement: <>One tap fills a tank in 6 hours, another in 4 hours. An open drain empties it in 12 hours. All three are open, and the tank is empty. How long does it take to fill?</>,
    options: opts("2 hours", "2 hours 24 minutes", "3 hours", "4 hours"),
    verify: "C",
    solution: <p>Add up what happens in one hour: <M>{r`\tfrac16 + \tfrac14 - \tfrac1{12} = \tfrac13`}</M> of a tank. So 3 hours. <strong>Check:</strong> in 3 hours, the taps bring <M>{r`\tfrac12 + \tfrac34`}</M> tanks and the drain takes <M>{r`\tfrac14`}</M>. 2 hours 24 minutes is the answer without the drain.</p>,
  },
  {
    id: "p1-5", part: "aptitude",
    statement: <>A wooden cube with sides of 4 cm is painted on its four upright faces, but not on the top or the bottom. Then it&rsquo;s cut into cubes with sides of 1 cm. How many of them have exactly two painted faces?</>,
    options: opts("16", "20", "24", "32"),
    verify: "A",
    solution: <p>Two painted faces meet only along the four upright edges. Each of these edges has 4 small cubes: 16. <strong>Check:</strong> the corner cubes have three outer faces, but one of them is on the top or the bottom, and that one has no paint. So they count as well.</p>,
  },
  {
    id: "p1-6", part: "aptitude",
    statement: (
      <>
        Which order makes the best paragraph?
        <ul>
          <li>P: That&rsquo;s why the same recipe can fail in a mountain village and succeed by the sea.</li>
          <li>Q: Water boils when its vapour presses as hard as the air above it.</li>
          <li>R: High up, the air is thinner, so this happens at a lower temperature.</li>
          <li>S: And in water that boils at a lower temperature, beans take longer to cook.</li>
        </ul>
      </>
    ),
    options: opts("Q, R, S, P", "Q, S, R, P", "R, Q, S, P", "Q, R, P, S"),
    verify: "A",
    solution: <p>Look for words that point back. &ldquo;This happens&rdquo; in R needs Q before it. The lower temperature in S comes from R. &ldquo;That&rsquo;s why&rdquo; in P needs the reason, and that&rsquo;s S. <strong>Check:</strong> read it aloud: a law, what it means high up, what it does to beans, and the conclusion.</p>,
  },
  {
    id: "p1-7", part: "aptitude",
    statement: <>In a test, the girls of a class average 72 marks, the boys 66, and the whole class 68. Then six more girls join, who also average 72, and the class average rises to 69. How many were in the class at first?</>,
    options: opts("12", "18", "24", "30"),
    verify: "B",
    solution: <p>At first, 68 is 4 below the girls and 2 above the boys. So there are twice as many boys as girls: <M>{r`b = 2g`}</M>. Afterwards, 69 is right in the middle, so there are as many girls as boys: <M>{r`g + 6 = b`}</M>. That gives <M>{r`g = 6`}</M> and <M>{r`b = 12`}</M>, together 18. <strong>Check:</strong> <M>{r`(6 \cdot 72 + 12 \cdot 66)/18 = 1224/18 = 68`}</M>.</p>,
  },
  {
    id: "p1-8", part: "aptitude",
    statement: <>Five friends P, Q, R, S and T run a race. Nobody ties. P finishes directly before Q. T is neither first nor last. R finishes after S and before P. What&rsquo;s certain?</>,
    options: opts("P is fourth.", "R is third.", "T is second.", "R beats T."),
    verify: "A",
    solution: <p>S, R, then P and Q as a pair. T has to go in somewhere, but not first, not last, and not between P and Q. That leaves S T R P Q and S R T P Q. P is fourth in both, and the rest changes. <strong>Check:</strong> B and C are true only in the first order, D only in the second.</p>,
  },
  {
    id: "p1-9", part: "aptitude",
    statement: (
      <>
        A cinema sold these tickets, at these prices. Between which two months did its <em>income</em> grow by the largest percentage?
        <RowTable name="Sales" cols="month tickets price" rows="Jan 240 50 | Feb 300 45 | Mar 330 50 | Apr 400 50 | May 500 44" accent={LIME} />
      </>
    ),
    options: opts("January to February", "February to March", "March to April", "April to May"),
    verify: "B",
    solution: <p>The incomes are 12,000, 13,500, 16,500, 20,000 and 22,000. The rises are 1,500 on 12,000 (12.5%), 3,000 on 13,500 (22.2%), 3,500 on 16,500 (21.2%) and 2,000 on 20,000 (10%). <strong>Check:</strong> March to April is the largest rise in rupees, but it starts from more. And the largest rise in tickets, 25%, happens twice and says nothing about the income.</p>,
  },
  {
    id: "p1-10", part: "aptitude",
    statement: <>A sheet of paper, 8 cm by 4 cm, is folded along one of its diagonals. How large is the part that lies double?</>,
    options: opts(<>6 cm²</>, <>8 cm²</>, <>10 cm²</>, <>16 cm²</>),
    verify: "C",
    solution: (
      <>
        <p>The double part is a triangle with the diagonal at its base, and its two other sides are equal. Call them <M>x</M>. Beside it lies a right-angled triangle with the sides 4 and <M>{r`8 - x`}</M>, and <M>x</M> as its longest side:</p>
        <MathBlock>{r`4^2 + (8 - x)^2 = x^2 \;\Rightarrow\; 80 = 16x \;\Rightarrow\; x = 5.`}</MathBlock>
        <p>The side of length 5 lies on the edge of the sheet, and the height above it is 4: <M>{r`\tfrac12 \cdot 5 \cdot 4 = 10`}</M>.</p>
        <p><strong>Check:</strong> two small triangles stick out, with <M>{r`\tfrac12 \cdot 3 \cdot 4 = 6`}</M> each. <M>{r`2 \cdot 10 + 2 \cdot 6 = 32`}</M>, the whole sheet.</p>
      </>
    ),
  },

  // ---- one mark: one right choice
  {
    id: "p1-11", part: "probability", from: P.cov,
    statement: <>Two measurements have the same variance <M>{r`\sigma^2 > 0`}</M>. Their average has the variance <M>{r`\tfrac{\sigma^2}{4}`}</M>. What&rsquo;s their correlation?</>,
    options: opts(<M>{r`-1`}</M>, <M>{r`-\tfrac12`}</M>, <M>0</M>, <M>{r`\tfrac14`}</M>),
    verify: "B",
    solution: <p><M>{r`\operatorname{Var}\!\left(\tfrac{X+Y}{2}\right) = \tfrac{\sigma^2 + \sigma^2 + 2\rho\sigma^2}{4} = \tfrac{1 + \rho}{2}\,\sigma^2`}</M>. This is a quarter of <M>{r`\sigma^2`}</M> for <M>{r`\rho = -\tfrac12`}</M>. <strong>Check:</strong> with independent measurements it would be half. To do better than that, their errors have to work against each other.</p>,
  },
  {
    id: "p1-12", part: "code", from: P.ops,
    statement: <>What does this print?</>,
    code: `print(-7 // 2 + -7 % 3, 2 ** 3 ** 0)`,
    options: opts(<code>-4 1</code>, <code>-2 1</code>, <code>-2 2</code>, <code>-4 2</code>),
    verify: "C",
    solution: <p><code>//</code> rounds down, so <code>-7 // 2</code> is −4. The remainder has the sign of the divisor: <code>-7 % 3</code> is 2, because <M>{r`-7 = -3 \cdot 3 + 2`}</M>. Together −2. Powers go from the right: <M>{r`3^0 = 1`}</M> first, then <M>{r`2^1 = 2`}</M>. <strong>Check:</strong> from left to right it would be <M>{r`8^0 = 1`}</M>. That&rsquo;s the trap in the second number.</p>,
  },
  {
    id: "p1-13", part: "calculus", from: [P.limit, P.taylor],
    statement: <>What&rsquo;s <M>{r`\displaystyle\lim_{x \to 0} \frac{x - \sin x}{x^2 \ln(1 + x)}`}</M>?</>,
    options: opts(<M>0</M>, <M>{r`\tfrac16`}</M>, <M>{r`\tfrac13`}</M>, <M>1</M>),
    verify: "B",
    solution: <p>Expand both to the first power that survives. Above: <M>{r`x - \sin x = \tfrac{x^3}{6} - \dots`}</M> Below: <M>{r`\ln(1 + x) = x - \dots`}</M>, so it starts with <M>{r`x^3`}</M>. The quotient is <M>{r`\tfrac16`}</M>. <strong>Check:</strong> at <M>{r`x = 0.1`}</M> it&rsquo;s <M>{r`0.00016658 / 0.00095310 \approx 0.175`}</M>, already close. L&rsquo;Hôpital would need three rounds, each longer than the last.</p>,
  },
  {
    id: "p1-14", part: "data", from: P.bplus,
    statement: <>A B-tree and a B+ tree store the same keys in blocks of the same size. Why does the B+ tree often need fewer levels?</>,
    options: opts("Its leaves point to each other.", "It holds every key only once.", "Its nodes may be emptier than half.", "Its inner nodes hold no pointers to records, so more children fit into a block."),
    verify: "D",
    solution: <p>What counts is how many ways lead on from one block. In a B-tree, every key in an inner node drags a pointer to its record along, and that takes up room. A B+ tree keeps those in the leaves. <strong>Check:</strong> the linked leaves are real, but they help with ranges, not with height. And it&rsquo;s the B-tree that holds each key only once: in a B+ tree, some keys stand in a leaf <em>and</em> further up.</p>,
  },
  {
    id: "p1-15", part: "learning", from: P.folds,
    statement: <>A classifier is wrong on 24% of its training rows and on 26% of new ones. With ten times as much data, both numbers stay where they are. People who do this job are wrong 5% of the time. What&rsquo;s worth trying first?</>,
    options: opts("Collect even more rows.", "Use a stronger penalty on the weights.", "Use fewer features.", "Use a more flexible model."),
    verify: "D",
    solution: <p>The gap between the two errors is small, so the model isn&rsquo;t learning the rows by heart. But both are far above 5%. That&rsquo;s bias: the model can&rsquo;t express what&rsquo;s there. Make it more flexible. <strong>Check:</strong> the other three all fight variance, and there&rsquo;s hardly any: 2 points out of 26.</p>,
  },
  {
    id: "p1-16", part: "probability", from: P.test,
    statement: <>A test gives the p-value 0.08. What follows?</>,
    options: opts("At the 10% level, the same data would reject the null hypothesis.", "The null hypothesis is true with a chance of 8%.", "At the 5% level, the null hypothesis is now proved.", "A type II error happens with a chance of 92%."),
    verify: "A",
    solution: <p>You reject whenever the p-value is at most the level: <M>{r`0.08 \le 0.10`}</M>. The p-value is worked out <em>as if</em> the null hypothesis were true, so it can&rsquo;t say how likely that is. <strong>Check:</strong> not rejecting isn&rsquo;t a proof either. With ten times as much data, the same difference might give 0.0001.</p>,
  },
  {
    id: "p1-17", part: "algebra", from: P.det,
    statement: <><M>A</M> is a 3 by 3 matrix with <M>{r`\det A = 2`}</M>. What&rsquo;s the determinant of the adjugate of <M>{r`2A`}</M>?</>,
    options: opts(<M>16</M>, <M>32</M>, <M>64</M>, <M>256</M>),
    verify: "D",
    solution: <p><M>{r`\det(2A) = 2^3 \cdot 2 = 16`}</M>. For a 3 by 3 matrix <M>B</M>, <M>{r`B \operatorname{adj} B = (\det B)\, I`}</M>, and so <M>{r`\det(\operatorname{adj} B) = (\det B)^2 = 256`}</M>. <strong>Check:</strong> take <M>{r`A = \operatorname{diag}(1, 1, 2)`}</M>. Then <M>{r`2A = \operatorname{diag}(2, 2, 4)`}</M>, its adjugate is <M>{r`\operatorname{diag}(8, 8, 4)`}</M>, and that multiplies to 256.</p>,
  },
  {
    id: "p1-18", part: "reasoning", from: P.ucs,
    statement: <>Why would you use iterative deepening instead of breadth-first search on a large tree?</>,
    options: opts("It takes fewer nodes altogether.", "It never looks at a node twice.", "It finds the cheapest path, whatever the steps cost.", "It needs much less memory and still finds a shallowest goal."),
    verify: "D",
    solution: <p>It only remembers the path it&rsquo;s on, like depth-first search. And since the limit grows by one each time, the first goal it finds is a shallowest one. <strong>Check:</strong> A and B are exactly its price: the upper levels are walked through again in every round. C is wrong for both, because they count steps and not costs.</p>,
  },
  {
    id: "p1-19", part: "data", from: P.stars,
    statement: <>For each shop and each day, a warehouse stores four numbers about the sales: how many there were, their total, the largest one and the median one. For the whole chain and the whole year, which of these can&rsquo;t be worked out from the stored numbers?</>,
    options: opts("the average sale", "the largest sale", "the number of sales", "the median sale"),
    verify: "D",
    solution: <p>Counts and totals add up, and dividing them gives the average. The largest of the largest is the largest. But the median of medians isn&rsquo;t the median: you&rsquo;d need every single sale. <strong>Check:</strong> a day with the sales 1, 4, 5, 6, 9 and one with 2, 3, 5, 6, 9 store the same four numbers. Add another day with a single sale of 3. Now the overall median is 4.5 in the first case and 4 in the second.</p>,
  },
  {
    id: "p1-20", part: "probability", from: P.rv,
    statement: <>A random variable takes the values 1, 2, 3 and so on for ever, with <M>{r`P(X = k) = \dfrac{c}{k(k+1)}`}</M>. What&rsquo;s <M>{r`P(X \ge 4)`}</M>?</>,
    options: opts(<M>{r`\tfrac1{20}`}</M>, <M>{r`\tfrac15`}</M>, <M>{r`\tfrac14`}</M>, <M>{r`\tfrac34`}</M>),
    verify: "C",
    solution: <p><M>{r`\tfrac{1}{k(k+1)} = \tfrac1k - \tfrac1{k+1}`}</M>, so in the sum nearly everything cancels. From 1 on it&rsquo;s 1, which makes <M>{r`c = 1`}</M>. From 4 on, <M>{r`\tfrac14`}</M> is left. <strong>Check:</strong> the first three are <M>{r`\tfrac12 + \tfrac16 + \tfrac1{12} = \tfrac34`}</M>. And <M>{r`\tfrac1{20}`}</M> is only <M>{r`P(X = 4)`}</M>.</p>,
  },
  {
    id: "p1-21", part: "code", from: P.hash,
    statement: <>A hash table has 7 slots, from 0 to 6, and the home of a key is <code>key % 7</code>. If a slot is taken, quadratic probing tries 1, then 4, then 9 places after the home, always modulo 7. The keys 10, 17, 24 and 31 go in, in this order. Where does 31 land?</>,
    options: opts("in slot 0", "in slot 2", "in slot 5", "nowhere"),
    verify: "C",
    solution: <p>All four have the home 3. So 10 goes to 3 and 17 to <M>{r`3 + 1 = 4`}</M>. For 24 the next try is <M>{r`3 + 4 = 7`}</M>, which is slot 0. For 31 it&rsquo;s <M>{r`3 + 9 = 12`}</M>, which is slot 5. <strong>Check:</strong> the steps are counted from the home, and not from the last slot tried. A fifth key with this home wouldn&rsquo;t find a place, although three slots are still free: <M>{r`3 + 16`}</M> is slot 5 again.</p>,
  },
  {
    id: "p1-22", part: "calculus", from: P.func,
    statement: <>What kind of function is <M>{r`f(x) = \ln\!\left(x + \sqrt{x^2 + 1}\right)`}</M>?</>,
    options: opts("odd", "even", "neither even nor odd", "not defined for negative x"),
    verify: "A",
    solution: <p><M>{r`\left(\sqrt{x^2+1} + x\right)\left(\sqrt{x^2+1} - x\right) = 1`}</M>. The second factor is what stands in the logarithm for <M>{r`-x`}</M>. So the two logarithms add up to <M>{r`\ln 1 = 0`}</M>, and <M>{r`f(-x) = -f(x)`}</M>. <strong>Check:</strong> the root is always larger than <M>{r`|x|`}</M>, so the logarithm is defined everywhere. <M>{r`f(1) \approx 0.88`}</M> and <M>{r`f(-1) \approx -0.88`}</M>.</p>,
  },
  // ---- one mark: several can be right
  {
    id: "p1-23", part: "probability", many: true, from: P.events,
    statement: <><M>{r`P(A) = 0.6`}</M> and <M>{r`P(B) = 0.5`}</M>. Which values can <M>{r`P(A \cap B)`}</M> have?</>,
    options: opts("0.05", "0.1", "0.5", "0.55"),
    verify: "B, C",
    solution: <p>The two can&rsquo;t cover more than everything: <M>{r`0.6 + 0.5 - P(A \cap B) \le 1`}</M>, so it&rsquo;s at least 0.1. And the overlap can&rsquo;t be larger than either of them, so it&rsquo;s at most 0.5. Both ends are possible. <strong>Check:</strong> 0.1 happens if A and B together cover everything, 0.5 if B lies inside A.</p>,
  },
  {
    id: "p1-24", part: "learning", many: true, from: P.knn,
    statement: <>Which are true for <M>k</M>-nearest neighbours?</>,
    options: opts(<>With <M>{r`k = 1`}</M>, every training row is classified correctly, as long as no two rows lie in the same place.</>, <>If one feature is written in grams instead of kilograms, predictions can change.</>, <>A larger <M>k</M> makes the boundary more ragged.</>, <>Nearly all of the work is done during training.</>),
    verify: "A, B",
    solution: <p>A: the nearest neighbour of a training row is the row itself. B: in grams, the feature is a thousand times as large, and it alone decides who&rsquo;s near. C is the wrong way round: more votes smooth the boundary. D as well: training only stores the rows, and each prediction has to look through them. <strong>Check:</strong> B is why you scale features before you measure any distance.</p>,
  },
  {
    id: "p1-25", part: "data", many: true, from: [P.forms, P.split],
    statement: <>A table has the columns A, B and C, and the only dependency is <Fds>{"A -> B"}</Fds>. Which are true?</>,
    options: opts("It’s in second normal form.", "AC is its only candidate key.", "You can split it into AB and AC without losing information.", "If A → C held as well, it would be in Boyce-Codd normal form."),
    verify: "B, C, D",
    solution: <p>C never stands on the right, so it&rsquo;s in every key, and A has to join it: AC, and no other. But then B depends on A, which is only a part of the key. That breaks second normal form. For the split, the shared column A is a key of AB, so nothing is lost. With A → C too, A alone is the key, and every determinant is one. <strong>Check:</strong> after the split, both parts are in Boyce-Codd normal form.</p>,
  },
  {
    id: "p1-26", part: "code", many: true, from: P.heaps,
    statement: <>Which of these arrays are max-heaps?</>,
    options: opts(<code>[20, 15, 18, 8, 10, 17, 6]</code>, <code>[20, 18, 15, 17, 19, 9, 3]</code>, <code>[9, 9, 5, 1, 9, 5, 2]</code>, <code>[30, 12, 25, 9, 13, 24, 7]</code>),
    verify: "A, C",
    solution: <p>With places counted from 0, the children of place <M>i</M> are at <M>{r`2i + 1`}</M> and <M>{r`2i + 2`}</M>. In the second array, 19 is a child of 18. In the fourth, 13 is a child of 12. The other two have no such pair, and equal numbers are allowed. <strong>Check:</strong> a heap doesn&rsquo;t have to be sorted: in the first one, 8 stands before 10 and 17.</p>,
  },
  {
    id: "p1-27", part: "reasoning", many: true, from: P.entail,
    statement: <>You know <Fo>{"P -> Q"}</Fo> and <Fo>{"Q -> ~P"}</Fo>. Which of these follow?</>,
    options: opts(<Fo>{"~P"}</Fo>, <Fo>{"~Q"}</Fo>, <Fo>{"P -> R"}</Fo>, <Fo>{"~P -> Q"}</Fo>),
    verify: "A, C",
    solution: <p>If P were true, Q would be true, and then P would be false. So P is false in every model: A. An implication with a false first part is always true, whatever R is: C. Q can be true or false, which rules out B and D. <strong>Check:</strong> the model &ldquo;P false, Q true&rdquo; satisfies both and breaks B. &ldquo;P false, Q false&rdquo; satisfies both and breaks D.</p>,
  },
  {
    id: "p1-28", part: "algebra", many: true, from: P.basis,
    statement: <>You&rsquo;re given four vectors in <M>{r`\mathbb R^3`}</M>. What&rsquo;s certain, whatever they are?</>,
    options: opts("They’re linearly dependent.", "Some three of them are a basis.", "At least one of them is a combination of the other three.", "Every one of them is a combination of the other three."),
    verify: "A, C",
    solution: <p>More vectors than dimensions are always dependent: A. And dependent means that some combination with a factor other than 0 gives the zero vector. Solve it for that vector: C. <strong>Check:</strong> take (1, 0, 0), (0, 1, 0), (1, 1, 0) and (0, 0, 1). The last one isn&rsquo;t a combination of the others, so D fails. If all four are multiples of one vector, B fails.</p>,
  },
  // ---- one mark: a number
  {
    id: "p1-29", part: "probability", from: P.binom,
    statement: <>A quiz has 5 questions with 4 choices each, and one choice is right. Somebody guesses every answer. How likely is it that at least 4 are right? Give three decimals.</>,
    answer: r`0.016`, verify: "0.016",
    solution: <><MathBlock>{r`\binom54 \left(\tfrac14\right)^4 \tfrac34 + \left(\tfrac14\right)^5 = \frac{15 + 1}{1024} = \frac1{64} \approx 0.016.`}</MathBlock><p><strong>Check:</strong> the mean is 1.25 right answers with a standard deviation of about 0.97. Four are nearly three standard deviations away.</p></>,
  },
  {
    id: "p1-30", part: "probability", from: P.bias,
    statement: <>Single measurements have a standard deviation of 12. How many independent ones do you need, so that their mean has a standard error of 0.5?</>,
    answer: r`576`, verify: "576",
    solution: <p><M>{r`\tfrac{12}{\sqrt n} = 0.5`}</M> gives <M>{r`\sqrt n = 24`}</M> and <M>{r`n = 576`}</M>. <strong>Check:</strong> with 36 measurements it&rsquo;s 2. To get to a quarter of that, you need 16 times as many: <M>{r`16 \cdot 36 = 576`}</M>.</p>,
  },
  {
    id: "p1-31", part: "code", from: P.trees,
    statement: <>In a tree, every node has either no children or exactly three. It has 41 leaves. How many nodes have children?</>,
    answer: r`20`, verify: "20",
    solution: <p>Start with one leaf. Giving it three children turns one leaf into three, so each inner node adds 2 leaves: <M>{r`1 + 2n = 41`}</M>, and <M>{r`n = 20`}</M>. <strong>Check:</strong> 61 nodes and 60 edges, and every inner node has 3 edges below it: <M>{r`3 \cdot 20 = 60`}</M>.</p>,
  },
  {
    id: "p1-32", part: "learning", from: P.dtree,
    statement: <>A split in a decision tree sends 8 rows to the left, 6 of them positive, and 4 rows to the right, all of them negative. What&rsquo;s the Gini impurity after the split, with each side weighted by its size? Give two decimals.</>,
    answer: r`0.25`, verify: "0.25",
    solution: <p>Left: <M>{r`1 - 0.75^2 - 0.25^2 = 0.375`}</M>. Right: 0, because it&rsquo;s pure. Weighted: <M>{r`\tfrac{8}{12} \cdot 0.375 = 0.25`}</M>. <strong>Check:</strong> before the split there were 6 of each, with an impurity of 0.5. So this split removes half of it.</p>,
  },
  {
    id: "p1-33", part: "learning", from: P.nets,
    statement: <>A small network has the inputs <M>{r`x_1`}</M> and <M>{r`x_2`}</M> and two hidden ReLU units without a bias. The first has the weights (1, −1), the second (−1, 1). The output adds them up. What does it give for (3, 7)?</>,
    answer: r`4`, verify: "4",
    solution: <p>The first unit gets <M>{r`3 - 7 = -4`}</M> and gives 0. The second gets 4 and gives 4. The sum is 4. <strong>Check:</strong> for any input, one unit is silent and the other one gives the gap. So this network computes <M>{r`|x_1 - x_2|`}</M>, which no linear model can.</p>,
  },
  {
    id: "p1-34", part: "data", from: P.bins,
    statement: <>The values 5, 7, 8, 12, 15, 16, 21, 22 and 30 go into three bins with equally many values. Then each value is replaced by the mean of its bin. What does 15 become? Give two decimals.</>,
    answer: r`14.33`, verify: "14.33",
    solution: <p>The bins are (5, 7, 8), (12, 15, 16) and (21, 22, 30). The mean of the second is <M>{r`\tfrac{43}{3} \approx 14.33`}</M>. <strong>Check:</strong> with bins of equal <em>width</em>, the borders would be 13.33 and 21.67. Then 15 would share a bin with 16 and 21, and become 17.33.</p>,
  },
  {
    id: "p1-35", part: "calculus", from: P.peaks,
    statement: <>What&rsquo;s the smallest value of <M>{r`x + \dfrac{4}{x^2}`}</M> for <M>{r`x > 0`}</M>?</>,
    answer: r`3`, verify: "3",
    solution: <p>The derivative <M>{r`1 - \tfrac{8}{x^3}`}</M> is 0 at <M>{r`x = 2`}</M>, and there the value is <M>{r`2 + 1 = 3`}</M>. The second derivative <M>{r`\tfrac{24}{x^4}`}</M> is positive everywhere, so this is the minimum. <strong>Check:</strong> at 1 it&rsquo;s 5, and at 3 it&rsquo;s 3.44. The question asks for the value, not for the place.</p>,
  },

  // ---- two marks: one right choice
  {
    id: "p1-36", part: "probability", from: P.joint,
    statement: <>Two variables have the joint density <M>{r`f(x, y) = cx`}</M> for <M>{r`0 < y < x < 1`}</M>, and 0 elsewhere. What&rsquo;s <M>{r`P(X + Y < 1)`}</M>?</>,
    options: opts(<M>{r`\tfrac14`}</M>, <M>{r`\tfrac38`}</M>, <M>{r`\tfrac12`}</M>, <M>{r`\tfrac58`}</M>),
    verify: "B",
    solution: (
      <>
        <p>For a given <M>x</M>, <M>y</M> runs over a piece of length <M>x</M>. So <M>{r`\int_0^1 cx \cdot x\,dx = \tfrac c3 = 1`}</M>, and <M>{r`c = 3`}</M>. With <M>{r`y < 1 - x`}</M> as well, the piece has the length <M>x</M> up to <M>{r`x = \tfrac12`}</M>, and <M>{r`1 - x`}</M> after that:</p>
        <MathBlock>{r`3\int_0^{1/2} x^2\,dx + 3\int_{1/2}^1 x(1 - x)\,dx = \frac18 + \frac14 = \frac38.`}</MathBlock>
        <p><strong>Check:</strong> the line <M>{r`x + y = 1`}</M> cuts the triangle in half. But the density is larger on the right, so the left half gets less than <M>{r`\tfrac12`}</M>.</p>
      </>
    ),
  },
  {
    id: "p1-37", part: "code", from: P.recur,
    statement: <>What does this print?</>,
    code: `def f(n):
    if n < 2:
        return n
    return f(n // 2) + f(n - n // 2) + 1

print(f(100))`,
    options: opts("100", "127", "199", "200"),
    verify: "C",
    solution: <p>Each call splits <M>n</M> into two parts that add up to <M>n</M>. In the end, there are 100 ones, and each returns 1. Every split adds another 1, and to cut 100 into 100 pieces you need 99 cuts, however you do it: <M>{r`100 + 99 = 199`}</M>. <strong>Check:</strong> <M>{r`f(2) = 3`}</M> and <M>{r`f(3) = 1 + 3 + 1 = 5`}</M>. It&rsquo;s always <M>{r`2n - 1`}</M>.</p>,
  },
  {
    id: "p1-38", part: "learning", from: P.kmeans,
    statement: <><M>k</M>-means with two clusters runs on the numbers 1, 2, 4, 9 and 11. The centres start at 1 and 2. Where do they end?</>,
    options: opts("1 and 6.5", "1.5 and 8", <><M>{r`\tfrac73`}</M> and 10</>, "2 and 10"),
    verify: "C",
    solution: (
      <>
        <p>Round by round, always &ldquo;assign, then average&rdquo;:</p>
        <ul>
          <li>1 stays alone, the rest goes to 2. New centres: 1 and 6.5.</li>
          <li>2 is nearer to 1, but 4 is still nearer to 6.5. New centres: 1.5 and 8.</li>
          <li>Now 4 changes sides too. New centres: <M>{r`\tfrac73`}</M> and 10.</li>
        </ul>
        <p>After that, nobody moves. <strong>Check:</strong> the border is at <M>{r`\tfrac{7/3 + 10}{2} \approx 6.2`}</M>, between 4 and 9. The first two choices are the stops on the way, for anyone who stops too early.</p>
      </>
    ),
  },
  {
    id: "p1-39", part: "learning", from: P.pca,
    statement: <>The data has the mean (1, 1) and the covariance matrix <M>{r`\begin{pmatrix}5&2\\2&2\end{pmatrix}`}</M>. What&rsquo;s the score of the point (4, −1) on the first principal component? Take the direction whose first entry is positive.</>,
    options: opts(<M>{r`\tfrac{4}{\sqrt5}`}</M>, <M>{r`\tfrac{7}{\sqrt5}`}</M>, <M>{r`\tfrac{8}{\sqrt5}`}</M>, <M>4</M>),
    verify: "A",
    solution: (
      <>
        <p>Trace 7 and determinant 6 give the eigenvalues 6 and 1. For 6, the direction is <M>{r`(2, 1)`}</M>, and with length 1 it&rsquo;s <M>{r`\tfrac{1}{\sqrt5}(2, 1)`}</M>. Now subtract the mean, then take the inner product:</p>
        <MathBlock>{r`(4, -1) - (1, 1) = (3, -2), \qquad \frac{3 \cdot 2 - 2 \cdot 1}{\sqrt5} = \frac{4}{\sqrt5}.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`5 \cdot 2 + 2 \cdot 1 = 12 = 6 \cdot 2`}</M>. Without subtracting the mean you&rsquo;d get <M>{r`\tfrac{7}{\sqrt5}`}</M>, and without scaling the direction, 4.</p>
      </>
    ),
  },
  {
    id: "p1-40", part: "data", from: P.sqljoin,
    statement: (
      <>
        How many rows do the two queries give?
        <Tables>
          <RowTable name="Team" cols="id* name" rows="1 Red | 2 Blue | 3 Green" accent={LIME} />
          <RowTable name="Player" cols="id* team goals" rows="1 1 3 | 2 1 0 | 3 2 2 | 4 2 5 | 5 NULL 4" accent={LIME} />
        </Tables>
      </>
    ),
    code: `SELECT t.name, COUNT(p.id) FROM Team t LEFT JOIN Player p ON p.team = t.id
WHERE p.goals > 2 GROUP BY t.name;
SELECT t.name, COUNT(p.id) FROM Team t LEFT JOIN Player p ON p.team = t.id AND p.goals > 2
GROUP BY t.name`,
    options: opts("2 and 2", "2 and 3", "3 and 2", "3 and 3"),
    verify: "B",
    solution: <p>In the first query, the join keeps Green with NULLs for the player. But then <code>WHERE p.goals &gt; 2</code> throws that row out again, because NULL &gt; 2 isn&rsquo;t true. In the second, the condition belongs to the join. If no player fits, the team still stays: Green, with the count 0. <strong>Check:</strong> player 5 has no team and never shows up. A condition on the right-hand table in <code>WHERE</code> turns a left join into an inner one.</p>,
  },
  {
    id: "p1-41", part: "data", from: P.forms,
    statement: <>A table has the columns A, B, C, D and E, and the dependencies <Fds>{"AB -> CD, D -> B, C -> E"}</Fds>. What&rsquo;s the highest normal form it&rsquo;s in?</>,
    options: opts("first", "second", "third", "Boyce-Codd"),
    verify: "B",
    solution: (
      <>
        <p>A is never on the right, so it&rsquo;s in every key. AB is a key. And since D gives B, so is AD. That makes A, B and D prime, and C and E not.</p>
        <p>D → B looks bad, but B is prime, so third normal form doesn&rsquo;t mind. C → E is the problem: C isn&rsquo;t a superkey, and E isn&rsquo;t prime. So it&rsquo;s not in third.</p>
        <p>Second normal form only asks whether C or E depends on <em>part</em> of a key. A alone gives nothing, B gives nothing, and D gives only B. So it&rsquo;s in second.</p>
        <p><strong>Check:</strong> AD → D → B, then AB → CD, and C → E. So AD does reach everything.</p>
      </>
    ),
  },
  {
    id: "p1-42", part: "algebra", from: P.systems,
    statement: (
      <>
        For which numbers <M>k</M> does this system have a solution?
        <MathBlock>{r`\begin{aligned} x + 2y + z &= -1\\ 2x + y - z &= k\\ x - 4y - 5z &= k^2 \end{aligned}`}</MathBlock>
      </>
    ),
    options: opts(<>for every <M>k</M></>, <>for no <M>k</M></>, <>only for <M>{r`k = 1`}</M> and <M>{r`k = -3`}</M></>, <>only for <M>{r`k = -1`}</M> and <M>{r`k = 3`}</M></>),
    verify: "D",
    solution: (
      <>
        <p>Eliminate <M>x</M>. The second row minus twice the first, and the third minus the first:</p>
        <MathBlock>{r`-3y - 3z = k + 2, \qquad -6y - 6z = k^2 + 1.`}</MathBlock>
        <p>The left sides are the same up to a factor of 2. So the right sides have to be as well: <M>{r`k^2 + 1 = 2k + 4`}</M>, or <M>{r`(k - 3)(k + 1) = 0`}</M>.</p>
        <p><strong>Check:</strong> for <M>{r`k = -1`}</M>, take <M>{r`z = 0`}</M>: <M>{r`y = -\tfrac13`}</M> and <M>{r`x = -\tfrac13`}</M>. The third equation gives <M>{r`-\tfrac13 + \tfrac43 = 1 = k^2`}</M>. For these two values, there are infinitely many solutions.</p>
      </>
    ),
  },
  {
    id: "p1-43", part: "reasoning", from: P.bnet,
    statement: (
      <>
        Every variable in this network has <em>three</em> possible values. How many numbers do its tables need, if you leave out those that follow from the others?
        <NetDraw net="A; B; C|AB; D|C" rows="A . B / . C . / . D ." label="A and B point at C, and C points at D" accent={LIME} />
      </>
    ),
    options: opts("14", "28", "42", "80"),
    verify: "B",
    solution: <p>In each row of a table, the three chances add up to 1, so two numbers are enough. A and B have one row each, C has <M>{r`3 \cdot 3 = 9`}</M> rows and D has 3: <M>{r`2(1 + 1 + 9 + 3) = 28`}</M>. <strong>Check:</strong> 14 counts the rows, 42 counts every number in the tables, and 80 is what the full joint table needs: <M>{r`3^4 - 1`}</M>.</p>,
  },
  {
    id: "p1-44", part: "calculus", from: P.smooth,
    statement: <>At how many places in the interval <M>{r`(-10, 10)`}</M> is <M>{r`f(x) = x\,|\sin x|`}</M> <em>not</em> differentiable?</>,
    options: opts("0", "3", "6", "7"),
    verify: "C",
    solution: <p>Corners can only appear where <M>{r`\sin x`}</M> changes its sign: at the multiples of <M>π</M>. Between −10 and 10 these are 0, ±<M>π</M>, ±2<M>π</M> and ±3<M>π</M> (9.42), seven of them. At 0, though, the factor <M>x</M> flattens the corner: <M>{r`\tfrac{f(h)}{h} = |\sin h| \to 0`}</M> from both sides. That leaves 6. <strong>Check:</strong> near <M>π</M>, the slopes are <M>{r`-\pi`}</M> on the left and <M>{r`+\pi`}</M> on the right.</p>,
  },
  {
    id: "p1-45", part: "probability", from: P.bayes,
    statement: <>Machine A fills 60% of the boxes, and 2% of its screws are bad. Machine B fills 40%, and 5% of its screws are bad. You open one box and test two screws from it. Both are bad. How likely is it that the box came from B?</>,
    options: opts("0.40", "0.63", "0.81", "0.91"),
    verify: "C",
    solution: (
      <>
        <p>Both screws come from the same machine, so its rate counts twice:</p>
        <MathBlock>{r`\frac{0.4 \cdot 0.05^2}{0.4 \cdot 0.05^2 + 0.6 \cdot 0.02^2} = \frac{0.00100}{0.00100 + 0.00024} \approx 0.81.`}</MathBlock>
        <p><strong>Check:</strong> in odds, B starts at <M>{r`\tfrac46`}</M>, and each bad screw multiplies that by <M>{r`\tfrac52`}</M>. After one it&rsquo;s <M>{r`\tfrac53`}</M>, or 0.63. After two it&rsquo;s <M>{r`\tfrac{25}{6}`}</M>, or 0.81.</p>
      </>
    ),
  },
  {
    id: "p1-46", part: "code", from: P.short,
    statement: (
      <>
        Dijkstra&rsquo;s algorithm runs from S on this graph. Once a node has been taken from the queue, its distance is final. How many nodes end up with a wrong distance?
        <GraphDraw g="S>A:4 S>B:6 B>A:-3 A>C:1" at={{ S: [0, 0.6], A: [1.3, 0], B: [1.3, 1.2], C: [2.6, 0] }} unit={92} label="S to A costs 4, S to B 6, B to A minus 3, and A to C 1" accent={LIME} />
      </>
    ),
    options: opts("0", "1", "2", "3"),
    verify: "C",
    solution: <p>It takes S (0), then A (4), then C (5), then B (6). Only now does it see the way over B to A, for <M>{r`6 - 3 = 3`}</M>. But A is already final. So A keeps 4 instead of 3, and C keeps 5 instead of 4. <strong>Check:</strong> the mistake at A spreads to everything that was reached through A. With negative weights, use Bellman-Ford.</p>,
  },
  // ---- two marks: several can be right
  {
    id: "p1-47", part: "probability", many: true, from: [P.cdf, P.dens],
    statement: <>A random variable has the CDF <M>{r`F(x) = 1 - \tfrac{1}{x^2}`}</M> for <M>{r`x \ge 1`}</M>, and 0 below. Which are true?</>,
    options: opts("Its median is 2.", "Its mean is 2.", "Its variance isn’t finite.", <><M>{r`P(X > 4 \mid X > 2) = \tfrac14`}</M></>),
    verify: "B, C, D",
    solution: (
      <>
        <p>The density is <M>{r`\tfrac{2}{x^3}`}</M>. So</p>
        <MathBlock>{r`E[X] = \int_1^\infty \frac{2}{x^2}\,dx = 2, \qquad E[X^2] = \int_1^\infty \frac2x\,dx = \infty.`}</MathBlock>
        <p>For the median, <M>{r`\tfrac{1}{x^2} = \tfrac12`}</M> gives <M>{r`\sqrt2`}</M>. And <M>{r`P(X > 4 \mid X > 2) = \tfrac{1/16}{1/4} = \tfrac14`}</M>.</p>
        <p><strong>Check:</strong> the mean lies well above the median. That fits a density with a long tail on the right.</p>
      </>
    ),
  },
  {
    id: "p1-48", part: "code", many: true, from: P.names,
    statement: <>This code runs. Which expressions are <code>True</code> afterwards?</>,
    code: `a = [1, 2]
b = a
c = a[:]
b += [3]
a = a + [4]`,
    options: opts(<code>b == [1, 2, 3]</code>, <code>a is b</code>, <code>c == [1, 2]</code>, <code>len(a) == 4</code>),
    verify: "A, C, D",
    solution: <p><code>b</code> is a second name for the list of <code>a</code>, and <code>c</code> is a copy. <code>b += [3]</code> changes the shared list itself, so <code>a</code> sees the 3 too. <code>a + [4]</code> builds a <em>new</em> list, and only <code>a</code> moves over to it. <strong>Check:</strong> at the end there are three lists: <code>[1, 2, 3, 4]</code> for <code>a</code>, <code>[1, 2, 3]</code> for <code>b</code> and <code>[1, 2]</code> for <code>c</code>.</p>,
  },
  {
    id: "p1-49", part: "code", many: true, from: P.dfs,
    statement: (
      <>
        Depth-first search starts at S. The neighbours of a node may be tried in any order. In which of these orders can the nodes be reached?
        <GraphDraw g="S-A S-B A-C B-C C-D B-E" at={{ S: [0, 0.6], A: [1.1, 0], B: [1.1, 1.2], C: [2.2, 0.4], D: [3.2, 0], E: [2.2, 1.4] }} unit={78} label="S is joined to A and B, C to A, B and D, and B to E" accent={LIME} />
      </>
    ),
    options: opts("S, A, C, D, B, E", "S, A, C, B, E, D", "S, B, E, A, C, D", "S, B, C, D, A, E"),
    verify: "A, B, D",
    solution: <p>Go as deep as you can, and only step back when a node has no new neighbour left. In the third order, the search returns from E to B. But B still has a new neighbour, C. It has to go there before it may return to S and try A. <strong>Check:</strong> the fourth one works: from B to C, to D, back to C, to A. Then all the way back to B, where E is left.</p>,
  },
  {
    id: "p1-50", part: "learning", many: true, from: P.logit,
    statement: <>A logistic regression has the log odds <M>{r`x_1 \ln 2 - x_2`}</M> for class 1. Which are true?</>,
    options: opts(<>If <M>{r`x_1`}</M> grows by 1, the odds double.</>, <>If <M>{r`x_1`}</M> grows by 1, the probability doubles.</>, <>The point (0, 0) lies on the decision boundary.</>, <>If you multiply both weights by 10, the boundary stays, but the probabilities change.</>),
    verify: "A, C, D",
    solution: <p>The odds are <M>{r`2^{x_1} e^{-x_2}`}</M>, so one more step in <M>{r`x_1`}</M> doubles them. At (0, 0) the log odds are 0, and the probability is <M>{r`\tfrac12`}</M>. Multiplying all weights keeps the line where the log odds are 0, but away from it, everything becomes more extreme. <strong>Check:</strong> B can&rsquo;t be: from 0.6, a doubled probability would be 1.2. Doubled odds take 0.6 to 0.75.</p>,
  },
  {
    id: "p1-51", part: "data", many: true, from: [P.algebra, P.division],
    statement: <>R and T have the columns <code>a</code> and <code>b</code>, and S has <code>b</code> and <code>c</code>. Which equations hold for all tables?</>,
    options: opts(<Alg>{"σ[a > 3](R ⋈ S) = σ[a > 3](R) ⋈ S"}</Alg>, <Alg>{"π[a](R ∩ T) = π[a](R) ∩ π[a](T)"}</Alg>, <Alg>{"R − (R − T) = R ∩ T"}</Alg>, <Alg>{"π[a](R − T) = π[a](R) − π[a](T)"}</Alg>),
    verify: "A, C",
    solution: <p>A: the condition only looks at R, so you may filter before you join. That&rsquo;s the most useful rule for fast queries. C: take away from R whatever isn&rsquo;t in T, and what both share is left. <strong>Check:</strong> for B and D, let R hold only (1, 2) and T only (1, 3). They share no row, but both contain a 1. So B gives nothing on the left and 1 on the right, and D gives 1 on the left and nothing on the right.</p>,
  },
  {
    id: "p1-52", part: "algebra", many: true, from: P.proj,
    statement: <><M>P</M> is the matrix that projects <M>{r`\mathbb R^3`}</M> straight down onto a plane through the origin. Which are true?</>,
    options: opts(<><M>P</M> has an inverse.</>, <>The trace of <M>P</M> is 2.</>, <><M>{r`I - 2P`}</M> is an orthogonal matrix.</>, <><M>{r`P\mathbf x`}</M> is never longer than <M>{r`\mathbf x`}</M>.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>Vectors in the plane stay (eigenvalue 1, twice), and the vector perpendicular to it goes to 0. So the trace is 2, and there&rsquo;s no inverse: once flattened, the height is lost.</p>
        <p>With <M>{r`P^\top = P`}</M> and <M>{r`P^2 = P`}</M>: <M>{r`(I - 2P)^\top (I - 2P) = I - 4P + 4P^2 = I`}</M>. That&rsquo;s a reflection. And D is Pythagoras: a leg is never longer than the longest side.</p>
        <p><strong>Check:</strong> for the floor, <M>{r`P = \operatorname{diag}(1, 1, 0)`}</M> and <M>{r`I - 2P = \operatorname{diag}(-1, -1, 1)`}</M>.</p>
      </>
    ),
  },
  {
    id: "p1-53", part: "reasoning", many: true, from: P.quant,
    statement: (
      <>
        A small world has three people: ana, ben and cem. The table says who likes whom, and <Fo>{"L(x, y)"}</Fo> means that x likes y. Which sentences are true there?
        <RowTable name="Likes" cols="x y" rows="ana ben | ben ben | cem ben | ana cem" accent={LIME} />
      </>
    ),
    options: opts(<Fo>{"some y all x L(x, y)"}</Fo>, <Fo>{"all y some x L(x, y)"}</Fo>, <Fo>{"all x all y (L(x, y) -> L(y, x))"}</Fo>, <Fo>{"some x all y (L(x, y) -> y = x)"}</Fo>),
    verify: "A, D",
    solution: <p>A: is there one person whom everybody likes? Yes, ben. B: is everybody liked by someone? Nobody likes ana. C: ana likes ben, but ben doesn&rsquo;t like ana. D: is there somebody who likes nobody but, at most, themselves? Again ben. <strong>Check:</strong> A and B use the same words in a different order. A needs one person for all, and B only one for each.</p>,
  },
  {
    id: "p1-54", part: "calculus", many: true, from: P.taylor,
    statement: <>Let <M>{r`f(x) = x^2 e^{-x^2}`}</M>. Which are true?</>,
    options: opts(<><M>{r`f''(0) = 1`}</M></>, <>The fourth derivative at 0 is −24.</>, <>The fifth derivative at 0 is 0.</>, <>The Taylor series around 0 gives <M>{r`f(x)`}</M> for every <M>x</M>.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>Don&rsquo;t differentiate. Put <M>{r`-x^2`}</M> into the series of the exponential function, and multiply by <M>{r`x^2`}</M>:</p>
        <MathBlock>{r`f(x) = x^2 - x^4 + \frac{x^6}{2} - \dots`}</MathBlock>
        <p>The factor in front of <M>{r`x^k`}</M> is the <M>k</M>th derivative divided by <M>{r`k!`}</M>. So <M>{r`f''(0) = 2`}</M>, the fourth one is <M>{r`-1 \cdot 24`}</M>, and the fifth is 0, because only even powers appear. The exponential series holds everywhere, and so does this one.</p>
        <p><strong>Check:</strong> <M>f</M> is even, so every odd derivative at 0 has to be 0.</p>
      </>
    ),
  },
  // ---- two marks: a number
  {
    id: "p1-55", part: "probability", from: P.orders,
    statement: <>A committee of 4 is chosen from 5 women and 6 men. It needs at least one woman and at least one man. Ada, one of the women, and Bert, one of the men, refuse to sit on it together. How many committees are possible?</>,
    answer: r`274`, verify: "274",
    solution: (
      <>
        <p>Start with all, and take away what isn&rsquo;t allowed. First those with only women or only men:</p>
        <MathBlock>{r`\binom{11}{4} - \binom54 - \binom64 = 330 - 5 - 15 = 310.`}</MathBlock>
        <p>Then those with both Ada and Bert. They already have a woman and a man, so the other two are free: <M>{r`\binom92 = 36`}</M>. That leaves 274.</p>
        <p><strong>Check:</strong> none of the 36 was taken away before, since they all have both a woman and a man. So nothing is subtracted twice.</p>
      </>
    ),
  },
  {
    id: "p1-56", part: "probability", from: P.tci,
    statement: <>16 measurements from a normal distribution have the mean 50 and the sample standard deviation 6. Where does the two-sided 95% confidence interval for the true mean end, at the top? The 97.5% points are 1.96 for the normal distribution, 2.131 for <M>t</M> with 15 degrees of freedom and 2.120 for <M>t</M> with 16. Give two decimals.</>,
    answer: r`53.20`, verify: "53.20",
    solution: <p>The spread is estimated from the sample, so it&rsquo;s <M>t</M> with <M>{r`16 - 1 = 15`}</M> degrees of freedom: <M>{r`50 + 2.131 \cdot \tfrac{6}{\sqrt{16}} = 50 + 3.1965 \approx 53.20`}</M>. <strong>Check:</strong> with 1.96 it would end at 52.94. The <M>t</M> interval has to be a little wider, because 6 is itself only an estimate.</p>,
  },
  {
    id: "p1-57", part: "probability", from: P.chitest,
    statement: (
      <>
        Two groups of 50 people were asked a question. What&rsquo;s the chi-squared statistic for the independence of group and answer? Give two decimals, without any correction.
        <RowTable name="Answers" cols="group yes no" rows="first 30 20 | second 10 40" accent={LIME} />
      </>
    ),
    answer: r`16.67`, verify: "16.67",
    solution: (
      <>
        <p>Altogether 40 yes and 60 no. If the group didn&rsquo;t matter, each group would have 20 yes and 30 no. Every cell is off by 10:</p>
        <MathBlock>{r`\frac{10^2}{20} + \frac{10^2}{30} + \frac{10^2}{20} + \frac{10^2}{30} = 10 + 6.67 = 16.67.`}</MathBlock>
        <p><strong>Check:</strong> there&rsquo;s one degree of freedom, and 3.84 would be enough at the 5% level. 60% against 20% is far beyond chance.</p>
      </>
    ),
  },
  {
    id: "p1-58", part: "code", from: P.bst,
    statement: <>The keys 40, 20, 60, 10, 30, 50, 70, 25 and 35 go into an empty binary search tree, in this order. Then somebody searches for one of the nine keys, each with the same chance. How many nodes does the search look at on average? Give two decimals.</>,
    answer: r`2.78`, verify: "2.78",
    solution: <p>40 is the root. 20 and 60 are on the second level, and 10, 30, 50 and 70 on the third. 25 and 35 are both below 30, on the fourth. A key on level <M>k</M> takes <M>k</M> looks: <M>{r`\tfrac{1 \cdot 1 + 2 \cdot 2 + 4 \cdot 3 + 2 \cdot 4}{9} = \tfrac{25}{9} \approx 2.78`}</M>. <strong>Check:</strong> no tree with 9 nodes does better, because the first three levels are full.</p>,
  },
  {
    id: "p1-59", part: "code", from: P.merge,
    statement: <>Five sorted lists have the lengths 8, 12, 15, 25 and 40. They&rsquo;re merged two at a time until one list is left. Merging lists of lengths <M>m</M> and <M>n</M> costs <M>{r`m + n`}</M> steps. What&rsquo;s the smallest total cost?</>,
    answer: r`215`, verify: "215",
    solution: (
      <>
        <p>Always merge the two shortest, because whatever is merged early gets copied again and again:</p>
        <MathBlock>{r`8 + 12 = 20, \qquad 15 + 20 = 35, \qquad 25 + 35 = 60, \qquad 40 + 60 = 100.`}</MathBlock>
        <p>Together 215.</p>
        <p><strong>Check:</strong> count how often each list is copied: <M>{r`4 \cdot (8 + 12) + 3 \cdot 15 + 2 \cdot 25 + 1 \cdot 40 = 215`}</M>. It&rsquo;s the same tree that Huffman builds for a code.</p>
      </>
    ),
  },
  {
    id: "p1-60", part: "learning", from: P.svm,
    statement: (
      <>
        A linear support vector machine has <M>{r`\mathbf w = (1, 2)`}</M> and <M>{r`b = -3`}</M>. What&rsquo;s the value of <M>{r`\tfrac12 \lVert \mathbf w \rVert^2 + C \sum_i \max(0,\, 1 - y_i(\mathbf w \cdot \mathbf x_i + b))`}</M> on these four points, with <M>{r`C = 0.5`}</M>? Give one decimal.
        <RowTable name="Points" cols="x₁ x₂ y" rows="2 1 +1 | 1 1 +1 | 0 1 −1 | 1 2 −1" accent={LIME} />
      </>
    ),
    answer: r`4.5`, verify: "4.5",
    solution: (
      <>
        <p>The scores <M>{r`x_1 + 2x_2 - 3`}</M> are 1, 0, −1 and 2. Times the class: 1, 0, 1 and −2. So the losses are 0, 1, 0 and 3.</p>
        <MathBlock>{r`\tfrac12 (1 + 4) + 0.5 \cdot (0 + 1 + 0 + 3) = 2.5 + 2 = 4.5.`}</MathBlock>
        <p><strong>Check:</strong> the second point lies exactly on the boundary, and that costs 1. The fourth is on the wrong side, beyond the other margin, so its loss is above 2.</p>
      </>
    ),
  },
  {
    id: "p1-61", part: "learning", from: P.line,
    statement: <>A line is fitted by least squares to the points (0, 1), (2, 3) and (4, 11). What&rsquo;s <M>{r`R^2`}</M>? Give two decimals.</>,
    answer: r`0.89`, verify: "0.89",
    solution: (
      <>
        <p>The means are 2 and 5. The slope is <M>{r`\tfrac{(-2)(-4) + 0 + 2 \cdot 6}{4 + 0 + 4} = 2.5`}</M>, and the line runs through (2, 5), so the predictions are 0, 5 and 10. The residuals are 1, −2 and 1.</p>
        <MathBlock>{r`R^2 = 1 - \frac{1 + 4 + 1}{16 + 4 + 36} = 1 - \frac{6}{56} \approx 0.89.`}</MathBlock>
        <p><strong>Check:</strong> the residuals add up to 0. And with one feature, <M>{r`R^2`}</M> is the squared correlation: <M>{r`\tfrac{20^2}{8 \cdot 56} \approx 0.89`}</M>.</p>
      </>
    ),
  },
  {
    id: "p1-62", part: "data", from: P.files,
    statement: <>A sorted file has 100,000 records of 120 bytes each. A block has 4,096 bytes, and no record may be cut in two. How many blocks does a binary search for one key read at most?</>,
    answer: r`12`, verify: "12",
    solution: <p>34 records fit into a block (<M>{r`34 \cdot 120 = 4080`}</M>). That makes <M>{r`\lceil 100000 / 34 \rceil = 2942`}</M> blocks. Each read halves what&rsquo;s left, and <M>{r`2^{11} = 2048 < 2942 \le 4096 = 2^{12}`}</M>: 12 reads. <strong>Check:</strong> the search runs over blocks, not over records. Within a block that&rsquo;s been read, searching costs no more reads. Over records, it would be 17.</p>,
  },
  {
    id: "p1-63", part: "algebra", from: P.svd,
    statement: <>What&rsquo;s the largest singular value of <M>{r`A = \begin{pmatrix}7&5\\1&5\end{pmatrix}`}</M>, divided by the smallest?</>,
    answer: r`3`, verify: "3",
    solution: (
      <>
        <MathBlock>{r`A^\top A = \begin{pmatrix}50&40\\40&50\end{pmatrix}`}</MathBlock>
        <p>has the eigenvalues <M>{r`50 + 40 = 90`}</M> and <M>{r`50 - 40 = 10`}</M>. The singular values are their square roots, and the quotient is <M>{r`\sqrt{90/10} = 3`}</M>.</p>
        <p><strong>Check:</strong> their product has to be <M>{r`|\det A| = 30`}</M>, and <M>{r`\sqrt{90 \cdot 10} = 30`}</M>. If you forget the root, you get 9.</p>
      </>
    ),
  },
  {
    id: "p1-64", part: "algebra", from: P.rank,
    statement: <><M>A</M> is a 5 by 7 matrix with rank 4, and <M>B</M> is a 7 by 6 matrix with <M>{r`AB = 0`}</M>. What&rsquo;s the largest rank that <M>B</M> can have?</>,
    answer: r`3`, verify: "3",
    solution: <p><M>{r`AB = 0`}</M> says that <M>A</M> sends every column of <M>B</M> to 0. So all the columns lie in the null space of <M>A</M>, which has the dimension <M>{r`7 - 4 = 3`}</M>. More than three independent columns aren&rsquo;t possible. <strong>Check:</strong> three are: take a basis of the null space as the first three columns, and fill up with zeros. The 5 rows of <M>A</M> don&rsquo;t matter here.</p>,
  },
  {
    id: "p1-65", part: "reasoning", from: P.astar,
    statement: (
      <>
        Greedy best-first search and A* both look for a way from S to G. The estimates are S 7, A 6, B 5, C 4, D 2 and G 0, and none of them is too high. How much longer is the way that greedy search finds?
        <GraphDraw g="S>A:2 S>B:3 A>C:4 B>C:2 B>D:5 C>G:4 D>G:3" at={{ S: [0, 0.6], A: [1.1, 0], B: [1.1, 1.2], C: [2.2, 0], D: [2.2, 1.2], G: [3.3, 0.6] }} unit={84} label="S to A costs 2, S to B 3, A to C 4, B to C 2, B to D 5, C to G 4 and D to G 3" accent={LIME} />
      </>
    ),
    answer: r`2`, verify: "2",
    solution: (
      <>
        <p>Greedy search only looks at the estimates: from S to B (5 is less than 6), from there to D (2 is less than 4), and on to G. That costs <M>{r`3 + 5 + 3 = 11`}</M>.</p>
        <p>With estimates that are never too high, A* finds the cheapest way, so you can just look for it: S, B, C, G with <M>{r`3 + 2 + 4 = 9`}</M>. Over A and C it would be 10. The difference is 2.</p>
        <p><strong>Check:</strong> A* sees D with <M>{r`8 + 2 = 10`}</M> and C with <M>{r`5 + 4 = 9`}</M>, and takes C.</p>
      </>
    ),
  },
];
