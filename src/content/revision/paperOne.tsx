import { Solve } from "@/components/Solve";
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
    solution: (
      <Solve
        idea={<>Look for the <strong>clue</strong> in the rest of the sentence before you compare the words. “Even its critics had nothing to add” means: nothing was missing. So you need a word about completeness.</>}
        choices={[
          <>“Exhaustive” means that nothing was left out. That’s just what the clue in the sentence asks for.</>,
          <>It means tiring. That’s about effort, not about completeness.</>,
          <>“Exhausted” means very tired, or used up. That fits a person or a supply, not a report.</>,
          <>“Exhaustible” means that something can run out, such as a supply of oil. That doesn’t fit a report.</>,
        ]}
        right="A"
        check={<>Put your own simple word in first: “so complete that even its critics …”. Then look for the choice that’s nearest to it.</>}
      />
    ),
  },
  {
    id: "p1-2", part: "aptitude",
    statement: <>A shop raises a price by 20% and then takes 15% off the new price. Now it costs ₹612. What did it cost at first?</>,
    options: opts("₹580", "₹583", "₹600", "₹643"),
    verify: "C",
    solution: (
      <Solve
        idea={<>Percentages one after the other <strong>multiply</strong>, because the second is taken from the new price, not from the old one. Up by 20% means times 1.2. Down by 15% means times 0.85.</>}
        steps={[
          { do: <>Up by 20% means times 1.2, and down by 15% means times 0.85. Multiply both.</>, math: r`1.2 \cdot 0.85 = 1.02` },
          { do: <>So 612 is 1.02 times the first price.</>, math: r`\frac{612}{1.02} = 600` },
        ]}
        check={<>Forwards: 600 rises to 720. 15% of 720 is 108, and <M>{r`720 - 108 = 612`}</M>. If you simply add the percentages (+20 − 15 = +5), you get 583, and that’s one of the wrong choices on purpose.</>}
      />
    ),
  },
  {
    id: "p1-3", part: "aptitude",
    statement: <>In a village, all bakers are cyclists. Some cyclists are singers. No singer is a teacher. What follows for certain?</>,
    options: opts("Some bakers are singers.", "No baker is a teacher.", "Some teachers are cyclists.", "Some cyclists aren’t teachers."),
    verify: "D",
    solution: (
      <Solve
        idea={<>“For certain” means: true in <strong>every</strong> village that fits the sentences. To throw a choice out, one possible village is enough. To keep one, follow the sentences step by step.</>}
        steps={[
          { do: <>Take the cyclists who sing. By the second sentence there are some. By the third, none of them is a teacher. So some cyclists aren’t teachers.</> },
        ]}
        choices={[
          <>Bakers are cyclists, but the singing cyclists may all be other people.</>,
          <>Imagine a village in which one baker also teaches. None of the sentences forbids it. So B isn’t certain.</>,
          <>Imagine a village in which no teacher cycles at all. It fits all the sentences. So C isn’t certain.</>,
          <>The cyclists from the step above aren’t teachers. So there really are such cyclists, in every village that fits.</>,
        ]}
        right="D"
        check={<>One village refutes A and B: a baker who cycles and teaches, and another person who cycles and sings. All three sentences hold there.</>}
      />
    ),
  },
  {
    id: "p1-4", part: "aptitude",
    statement: <>One tap fills a tank in 6 hours, another in 4 hours. An open drain empties it in 12 hours. All three are open, and the tank is empty. How long does it take to fill?</>,
    options: opts("2 hours", "2 hours 24 minutes", "3 hours", "4 hours"),
    verify: "C",
    solution: (
      <Solve
        idea={<>With taps, don’t add the times. Add what happens <strong>in one hour</strong>: each tap fills a certain share of the tank, and the drain takes a share away.</>}
        steps={[
          { do: <>See which part of the tank is filled in one hour. The drain counts with a minus.</>, math: r`\frac16 + \frac14 - \frac{1}{12} = \frac{2 + 3 - 1}{12} = \frac{4}{12} = \frac13` },
          { do: <>A third of a tank each hour.</>, math: r`3 \text{ hours}` },
        ]}
        check={<>In 3 hours the taps bring <M>{r`\frac12 + \frac34 = \frac54`}</M> tanks, and the drain takes <M>{r`\frac14`}</M>. One tank is left. Without the drain it would be 2 hours 24 minutes, and that’s one of the wrong choices.</>}
      />
    ),
  },
  {
    id: "p1-5", part: "aptitude",
    statement: <>A wooden cube with sides of 4 cm is painted on its four upright faces, but not on the top or the bottom. Then it&rsquo;s cut into cubes with sides of 1 cm. How many of them have exactly two painted faces?</>,
    options: opts("16", "20", "24", "32"),
    verify: "A",
    solution: (
      <Solve
        idea={<>Picture the big cube. Two painted faces meet only along the four <strong>upright</strong> edges. So the small cubes with two painted faces stand along those edges.</>}
        steps={[
          { do: <>Each upright edge has 4 small cubes, also at the top and the bottom.</>, math: r`4 \cdot 4 = 16` },
        ]}
        check={<>Do the corner cubes count? They have three outer faces, but one of them lies on the top or the bottom, and that one has no paint. So two painted faces. They count.</>}
      />
    ),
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
    solution: (
      <Solve
        idea={<>Look for words that point <strong>back</strong>: “this”, “that’s why”, “and”. Each needs something before it. Chain the sentences together with these words.</>}
        steps={[
          { do: <>R says “this happens at a lower temperature”. So Q, which explains boiling, stands before it.</> },
          { do: <>S speaks of “a lower temperature”. That comes from R.</> },
          { do: <>P says “That’s why”. It needs the reason, and that’s S.</>, math: r`Q, \ R, \ S, \ P` },
        ]}
        check={<>Read it aloud: a law, what it means high up, what it does to beans, and the conclusion. Each sentence picks up something from the one before.</>}
      />
    ),
  },
  {
    id: "p1-7", part: "aptitude",
    statement: <>In a test, the girls of a class average 72 marks, the boys 66, and the whole class 68. Then six more girls join, who also average 72, and the class average rises to 69. How many were in the class at first?</>,
    options: opts("12", "18", "24", "30"),
    verify: "B",
    solution: (
      <Solve
        idea={<>An overall average lies between the two group averages, and nearer to the <strong>larger</strong> group. The distances tell you the ratio of the sizes. Use that twice.</>}
        steps={[
          { do: <>At first 68 is 4 below the girls and 2 above the boys. So there are twice as many boys.</>, math: r`b = 2g` },
          { do: <>Afterwards 69 is 3 from both. So there are equally many.</>, math: r`g + 6 = b` },
          { do: <>Put the first equation into the second, and solve.</>, math: r`g + 6 = 2g \quad\Rightarrow\quad g = 6, \quad b = 12`, why: <><MathBlock tight>{r`6 + 12 = 18`}</MathBlock></> },
        ]}
        check={<><M>{r`\frac{6 \cdot 72 + 12 \cdot 66}{18} = \frac{432 + 792}{18} = \frac{1224}{18} = 68`}</M>. Right.</>}
      />
    ),
  },
  {
    id: "p1-8", part: "aptitude",
    statement: <>Five friends P, Q, R, S and T run a race. Nobody ties. P finishes directly before Q. T is neither first nor last. R finishes after S and before P. What&rsquo;s certain?</>,
    options: opts("P is fourth.", "R is third.", "T is second.", "R beats T."),
    verify: "A",
    solution: (
      <Solve
        idea={<>Put the clues together: first the fixed chain, then see where the free person can stand. “Certain” is only what holds in <strong>all</strong> orders that are left.</>}
        steps={[
          { do: <>S comes before R, R before P, and Q directly after P. So S, R, and the pair P Q.</> },
          { do: <>T isn’t first or last, and can’t stand between P and Q. Two places are left.</>, math: r`S\ T\ R\ P\ Q \qquad \text{or} \qquad S\ R\ T\ P\ Q` },
        ]}
        choices={[
          <>In both orders that fit, P has the fourth place. So it’s certain.</>,
          <>R is third in the first order, but second in the other one. What holds in only one of the two isn’t certain.</>,
          <>T is second in the first order, but third in the other. So it isn’t certain.</>,
          <>R beats T only in the second order. In the first, T comes in before R.</>,
        ]}
        right="A"
        check={<>Go through the clues once more with both orders. Everything fits. So the answer can’t be more than what the two have in common.</>}
      />
    ),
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
    solution: (
      <Solve
        idea={<>Income is tickets <strong>times</strong> price. So first work out the five incomes. Then compare the rises in percent: rise divided by the value <strong>before</strong>.</>}
        steps={[
          { do: <>The incomes and the rises.</>, why: <><RowTable cols="step from to rise percent" rows="Jan-Feb 12000 13500 1500 12.5 | Feb-Mar 13500 16500 3000 22.2 | Mar-Apr 16500 20000 3500 21.2 | Apr-May 20000 22000 2000 10" /></> },
          { do: <>Compare the percentages, not the amounts in rupees. The largest is from</>, math: r`\text{February to March}` },
        ]}
        check={<>March to April is the largest rise in rupees, but it starts from more. And the rise in tickets says nothing here, because the price changes too.</>}
      />
    ),
  },
  {
    id: "p1-10", part: "aptitude",
    statement: <>A sheet of paper, 8 cm by 4 cm, is folded along one of its diagonals. How large is the part that lies double?</>,
    options: opts(<>6 cm²</>, <>8 cm²</>, <>10 cm²</>, <>16 cm²</>),
    verify: "C",
    solution: (
      <Solve
        idea={<>Folding is a reflection, so the double part has two equal sides: a triangle on the diagonal. Beside it lies a <strong>right-angled</strong> triangle in which you know enough for Pythagoras.</>}
        steps={[
          { do: <>Call the equal sides x. The right-angled triangle has the sides 4 and 8 − x, and x is its longest side.</>, math: r`4^2 + (8 - x)^2 = x^2` },
          { do: <>Multiply out. The squares of x cancel.</>, math: r`16 + 64 - 16x = 0 \quad\Rightarrow\quad x = 5` },
          { do: <>The side of length 5 lies on the long edge of the sheet, and the height above it is 4.</>, math: r`\frac12 \cdot 5 \cdot 4 = 10` },
        ]}
        check={<>Two small triangles stay single, with <M>{r`\frac12 \cdot 3 \cdot 4 = 6`}</M> each. Together <M>{r`2 \cdot 10 + 2 \cdot 6 = 32`}</M>, and that’s the whole sheet, <M>{r`8 \cdot 4`}</M>.</>}
      />
    ),
  },

  // ---- one mark: one right choice
  {
    id: "p1-11", part: "probability", from: P.cov,
    statement: <>Two measurements have the same variance <M>{r`\sigma^2 > 0`}</M>. Their average has the variance <M>{r`\tfrac{\sigma^2}{4}`}</M>. What&rsquo;s their correlation?</>,
    options: opts(<M>{r`-1`}</M>, <M>{r`-\tfrac12`}</M>, <M>0</M>, <M>{r`\tfrac14`}</M>),
    verify: "B",
    solution: (
      <Solve
        idea={<>The variance of an average contains the covariance: <M>{r`\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}`}</M>. Dividing by 2 divides the variance by 4. Call the correlation <M>{r`\rho`}</M>.</>}
        steps={[
          { do: <>Write out the variance of the average. The covariance is <M>{r`\rho\sigma^2`}</M>.</>, math: r`\frac{\sigma^2 + \sigma^2 + 2\rho\sigma^2}{4} = \frac{1 + \rho}{2}\sigma^2` },
          { do: <>That should be a quarter of <M>{r`\sigma^2`}</M>.</>, math: r`\frac{1 + \rho}{2} = \frac14 \quad\Rightarrow\quad \rho = -\frac12` },
        ]}
        check={<>With independent measurements the variance would be halved. Here it’s better than that. So the errors must work against each other: the correlation has to be negative.</>}
      />
    ),
  },
  {
    id: "p1-12", part: "code", from: P.ops,
    statement: <>What does this print?</>,
    code: `print(-7 // 2 + -7 % 3, 2 ** 3 ** 0)`,
    options: opts(<code>-4 1</code>, <code>-2 1</code>, <code>-2 2</code>, <code>-4 2</code>),
    verify: "C",
    solution: (
      <Solve
        idea={<>Two rules of Python. <code>//</code> rounds <strong>down</strong>, and <code>%</code> has the sign of the divisor. And powers are worked out from the <strong>right</strong>.</>}
        steps={[
          { do: <><code>-7 // 2</code>: −3.5 rounded down.</>, math: r`-4` },
          { do: <><code>-7 % 3</code>: what’s missing from −9 to −7?</>, math: r`2` },
          { do: <>Add the two results.</>, math: r`-4 + 2 = -2` },
          { do: <><code>2 ** 3 ** 0</code>: first <M>{r`3^0 = 1`}</M>, then <M>{r`2^1`}</M>.</>, math: r`2` },
        ]}
        check={<>From left to right you’d get <M>{r`8^0 = 1`}</M> for the second number. That’s the trap, and it leads to one of the wrong choices.</>}
      />
    ),
  },
  {
    id: "p1-13", part: "calculus", from: [P.limit, P.taylor],
    statement: <>What&rsquo;s <M>{r`\displaystyle\lim_{x \to 0} \frac{x - \sin x}{x^2 \ln(1 + x)}`}</M>?</>,
    options: opts(<M>0</M>, <M>{r`\tfrac16`}</M>, <M>{r`\tfrac13`}</M>, <M>1</M>),
    verify: "B",
    solution: (
      <Solve
        idea={<>Top and bottom both go to 0. So replace each by the beginning of its <strong>series</strong>, up to the first term that doesn’t cancel. Then compare the powers.</>}
        steps={[
          { do: <>On top, the <M>{r`x`}</M> cancels against the first term of the sine series.</>, math: r`x - \sin x = \frac{x^3}{6} - \cdots` },
          { do: <>The bottom: <M>{r`\ln(1 + x) = x - \cdots`}</M></>, math: r`x^2 \ln(1 + x) = x^3 - \cdots` },
          { do: <>Top and bottom both begin with <M>{r`x^3`}</M>. Divide the numbers in front.</>, math: r`\frac{1/6}{1} = \frac16` },
        ]}
        check={<>At <M>{r`x = 0.1`}</M> it’s about 0.175, near <M>{r`0.167`}</M> already. L’Hôpital would need three rounds, each longer than the last. So with limits at 0, think of the series first.</>}
      />
    ),
  },
  {
    id: "p1-14", part: "data", from: P.bplus,
    statement: <>A B-tree and a B+ tree store the same keys in blocks of the same size. Why does the B+ tree often need fewer levels?</>,
    options: opts("Its leaves point to each other.", "It holds every key only once.", "Its nodes may be emptier than half.", "Its inner nodes hold no pointers to records, so more children fit into a block."),
    verify: "D",
    solution: (
      <Solve
        idea={<>The number of levels depends on how many <strong>children</strong> fit into a block: the more ways lead on, the flatter the tree. So ask what takes up room in the inner nodes.</>}
        choices={[
          <>That’s true, but it helps with ranges, not with the height.</>,
          <>The other way round: a B-tree holds each key once. In a B+ tree some stand further up <strong>and</strong> in a leaf.</>,
          <>In both kinds of tree, a node must be at least half full. So that’s no difference between them.</>,
          <>In a B-tree every key in an inner node drags a pointer to its record along. A B+ tree keeps those in the leaves.</>,
        ]}
        right="D"
        check={<>In numbers: with keys of 8 bytes and pointers of 8, a B-tree node needs 24 bytes for each child, a B+ node 16. So half as many children again fit in.</>}
      />
    ),
  },
  {
    id: "p1-15", part: "learning", from: P.folds,
    statement: <>A classifier is wrong on 24% of its training rows and on 26% of new ones. With ten times as much data, both numbers stay where they are. People who do this job are wrong 5% of the time. What&rsquo;s worth trying first?</>,
    options: opts("Collect even more rows.", "Use a stronger penalty on the weights.", "Use fewer features.", "Use a more flexible model."),
    verify: "D",
    solution: (
      <Solve
        idea={<>Compare three numbers: training error, error on new rows, and what’s possible. A large <strong>gap</strong> between the first two means too much variance. Both far above what’s possible means <strong>bias</strong>.</>}
        steps={[
          { do: <>The gap is <M>{r`26 - 24 = 2`}</M> points: hardly any variance. But 24% is far above 5%.</> },
        ]}
        choices={[
          <>Ten times the data changed neither of the two errors. So even more rows won’t help.</>,
          <>A penalty makes the model less flexible. But it’s already too simple for the data, so that would make it worse.</>,
          <>Fewer features also make the model less flexible. That helps against variance, but here the model is already too simple.</>,
          <>The model can’t express what’s there. Give it more freedom.</>,
        ]}
        right="D"
        check={<>The first three all fight variance, and there’s hardly any. So before you do something, look which of the two is the trouble.</>}
      />
    ),
  },
  {
    id: "p1-16", part: "probability", from: P.test,
    statement: <>A test gives the p-value 0.08. What follows?</>,
    options: opts("At the 10% level, the same data would reject the null hypothesis.", "The null hypothesis is true with a chance of 8%.", "At the 5% level, the null hypothesis is now proved.", "A type II error happens with a chance of 92%."),
    verify: "A",
    solution: (
      <Solve
        idea={<>The <strong>p-value</strong> is the chance of data at least as extreme, <strong>if</strong> the null hypothesis is true. You reject if it’s at most the level. It says nothing about how likely the hypothesis itself is.</>}
        choices={[
          <>You reject when the p-value is at most the level. <M>{r`0.08 \le 0.10`}</M>, so at the 10% level you reject.</>,
          <>It’s worked out as if the hypothesis were true. So it can’t say how likely that is.</>,
          <>A p-value of 0.08 only says that the data aren’t surprising enough to reject the hypothesis. It may still be false. Not finding something isn’t a proof that it isn’t there.</>,
          <>The type II error depends on the true effect and the size of the sample.</>,
        ]}
        right="A"
        check={<>With ten times as much data the same difference might give 0.0001. So “not significant” often means only “not enough data”.</>}
      />
    ),
  },
  {
    id: "p1-17", part: "algebra", from: P.det,
    statement: <><M>A</M> is a 3 by 3 matrix with <M>{r`\det A = 2`}</M>. What&rsquo;s the determinant of the adjugate of <M>{r`2A`}</M>?</>,
    options: opts(<M>16</M>, <M>32</M>, <M>64</M>, <M>256</M>),
    verify: "D",
    solution: (
      <Solve
        idea={<>Two rules. A factor of 2 comes out of <strong>each</strong> of the three rows, so <M>{r`\det(2A) = 2^3 \det A`}</M>. And for the adjugate: <M>{r`B \cdot \operatorname{adj}B = (\det B) I`}</M>. Take determinants on both sides of that.</>}
        steps={[
          { do: <>In a 3 by 3 matrix, the factor 2 comes out of each of the three rows.</>, math: r`2^3 \cdot 2 = 16` },
          { do: <><M>{r`B`}</M> times its adjugate is <M>{r`\det B`}</M> times <M>{r`I`}</M>. Take determinants on both sides.</>, math: r`\det B \cdot \det(\operatorname{adj}B) = (\det B)^3 \quad\Rightarrow\quad \det(\operatorname{adj}B) = (\det B)^2` },
          { do: <>Put in 16.</>, math: r`16^2 = 256` },
        ]}
        check={<>Take a simple matrix with the determinant 2: 1, 1, 2 on the diagonal. Then 2A has 2, 2, 4, its adjugate 8, 8, 4, and <M>{r`8 \cdot 8 \cdot 4 = 256`}</M>.</>}
      />
    ),
  },
  {
    id: "p1-18", part: "reasoning", from: P.ucs,
    statement: <>Why would you use iterative deepening instead of breadth-first search on a large tree?</>,
    options: opts("It takes fewer nodes altogether.", "It never looks at a node twice.", "It finds the cheapest path, whatever the steps cost.", "It needs much less memory and still finds a shallowest goal."),
    verify: "D",
    solution: (
      <Solve
        idea={<><strong>Iterative deepening</strong> runs depth-first searches with a growing limit. So it needs only the memory of depth-first search, and still finds a goal on the highest possible level. The price is that the upper levels are repeated.</>}
        choices={[
          <>It takes more, because the upper levels come again in every round.</>,
          <>It looks at the upper nodes again in every round. So it doesn’t see each node only once, it sees many of them several times.</>,
          <>Both methods go down level by level, so they find the way with the fewest steps. If the steps cost different amounts, that needn’t be the cheapest way.</>,
          <>It only remembers the path it’s on, and the limit grows by one each time.</>,
        ]}
        right="D"
        check={<>How much more work is it? With 10 children only about 11% more nodes, because most of them are on the last level. A small price for so much memory.</>}
      />
    ),
  },
  {
    id: "p1-19", part: "data", from: P.stars,
    statement: <>For each shop and each day, a warehouse stores four numbers about the sales: how many there were, their total, the largest one and the median one. For the whole chain and the whole year, which of these can&rsquo;t be worked out from the stored numbers?</>,
    options: opts("the average sale", "the largest sale", "the number of sales", "the median sale"),
    verify: "D",
    solution: (
      <Solve
        idea={<>Can the total be worked out from the numbers of the <strong>parts</strong>? Counts and sums can be added, largest values compared. For a median you’d need the single sales.</>}
        choices={[
          <>Add up all the totals, add up all the numbers of sales, and divide. So this can be worked out.</>,
          <>Take the largest of all the stored largest values. The largest sale of the year must be one of them. So this can be worked out.</>,
          <>Add up all the stored numbers of sales. Each sale is counted in exactly one shop on one day. So this can be worked out.</>,
          <>To find the middle sale of the year, you’d need the single sales in order. The middle of the daily medians is usually another number. So this can’t be worked out.</>,
        ]}
        right="D"
        check={<>An example: the sales 1, 4, 5, 6, 9 and the sales 2, 3, 5, 6, 9 give the same four numbers. Add a day with a single sale of 3, and the overall medians are 4.5 and 4.</>}
      />
    ),
  },
  {
    id: "p1-20", part: "probability", from: P.rv,
    statement: <>A random variable takes the values 1, 2, 3 and so on for ever, with <M>{r`P(X = k) = \dfrac{c}{k(k+1)}`}</M>. What&rsquo;s <M>{r`P(X \ge 4)`}</M>?</>,
    options: opts(<M>{r`\tfrac1{20}`}</M>, <M>{r`\tfrac15`}</M>, <M>{r`\tfrac14`}</M>, <M>{r`\tfrac34`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>Split the fraction: <M>{r`\frac{1}{k(k + 1)} = \frac1k - \frac{1}{k + 1}`}</M>. In a sum nearly everything then <strong>cancels</strong>: each second part takes away the next first part.</>}
        steps={[
          { do: <>Split each term into a difference. Then nearly everything cancels, and the total must be 1.</>, math: r`\left(1 - \frac12\right) + \left(\frac12 - \frac13\right) + \cdots = 1 \quad\Rightarrow\quad c = 1` },
          { do: <>From 4 on only the first part of the first term is left.</>, math: r`\frac14` },
        ]}
        check={<>The first three terms: <M>{r`\frac12 + \frac16 + \frac{1}{12} = \frac{6 + 2 + 1}{12} = \frac34`}</M>. And <M>{r`1 - \frac34 = \frac14`}</M>. The choice <M>{r`\frac{1}{20}`}</M> is only the chance of exactly 4.</>}
      />
    ),
  },
  {
    id: "p1-21", part: "code", from: P.hash,
    statement: <>A hash table has 7 slots, from 0 to 6, and the home of a key is <code>key % 7</code>. If a slot is taken, quadratic probing tries 1, then 4, then 9 places after the home, always modulo 7. The keys 10, 17, 24 and 31 go in, in this order. Where does 31 land?</>,
    options: opts("in slot 0", "in slot 2", "in slot 5", "nowhere"),
    verify: "C",
    solution: (
      <Solve
        idea={<>In <strong>quadratic probing</strong> the steps are 1, 4, 9, 16, always counted from the <strong>home</strong>, not from the last slot tried. So work out the home first, then add and take the remainder by 7.</>}
        steps={[
          { do: <>All four keys have the home 3.</>, why: <><RowTable cols="key home tries slot" rows="10 3 3 3 | 17 3 3,_4 4 | 24 3 3,_4,_0 0 | 31 3 3,_4,_0,_5 5" />For 24: <M>{r`3 + 4 = 7`}</M>, that’s slot 0. For 31: <M>{r`3 + 9 = 12`}</M>, that’s slot 5.<MathBlock tight>{r`\text{slot } 5`}</MathBlock></> },
        ]}
        check={<>A fifth key with this home wouldn’t find a place, though three slots are still free: <M>{r`3 + 16 = 19`}</M> is slot 5 again, and after that the slots repeat. That’s a weakness of quadratic probing.</>}
      />
    ),
  },
  {
    id: "p1-22", part: "calculus", from: P.func,
    statement: <>What kind of function is <M>{r`f(x) = \ln\!\left(x + \sqrt{x^2 + 1}\right)`}</M>?</>,
    options: opts("odd", "even", "neither even nor odd", "not defined for negative x"),
    verify: "A",
    solution: (
      <Solve
        idea={<>To test for odd or even, look at <M>{r`f(-x)`}</M>. Here a product helps: the root plus x, times the root minus x, is exactly 1. And the second factor is what stands in the logarithm for −x.</>}
        steps={[
          { do: <>Compare <M>{r`x`}</M> and <M>{r`-x`}</M>. Multiply the two expressions inside the logarithms.</>, math: r`\left(\sqrt{x^2 + 1} + x\right)\left(\sqrt{x^2 + 1} - x\right) = x^2 + 1 - x^2 = 1` },
          { do: <>Take logarithms: they add up to <M>{r`\ln 1 = 0`}</M>.</>, math: r`f(x) + f(-x) = 0 \quad\Rightarrow\quad f(-x) = -f(x)`, why: <>So the function is odd.</> },
        ]}
        check={<>Is it defined for negative x? The root is always larger than x in size, so what stands in the logarithm is positive. And in numbers: <M>{r`f(1) \approx 0.88`}</M>, <M>{r`f(-1) \approx -0.88`}</M>.</>}
      />
    ),
  },
  // ---- one mark: several can be right
  {
    id: "p1-23", part: "probability", many: true, from: P.events,
    statement: <><M>{r`P(A) = 0.6`}</M> and <M>{r`P(B) = 0.5`}</M>. Which values can <M>{r`P(A \cap B)`}</M> have?</>,
    options: opts("0.05", "0.1", "0.5", "0.55"),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>The overlap of two events has two limits. It can’t be larger than the <strong>smaller</strong> event. And together they can’t cover more than everything, so they must overlap by a certain amount.</>}
        steps={[
          { do: <>The overlap can’t be larger than the smaller of the two events.</>, math: r`P(A \cap B) \le 0.5` },
          { do: <>And the union can’t be above 1. That gives the lower limit.</>, math: r`0.6 + 0.5 - P(A \cap B) \le 1 \quad\Rightarrow\quad P(A \cap B) \ge 0.1` },
        ]}
        choices={[
          <>The two chances add up to 1.1, and a chance can’t be above 1. So at least 0.1 must be counted twice, and that’s the overlap. 0.05 is too small.</>,
          <>Exactly the lower limit: A and B together cover everything.</>,
          <>That’s the upper limit: B lies completely inside A. So 0.5 is possible.</>,
          <>The overlap is a part of B, and B has only the chance 0.5. So it can’t be 0.55.</>,
        ]}
        right="B, C"
        check={<>Both limits can really be reached, as the two pictures show. If the events were independent, it would be 0.3, somewhere in between.</>}
      />
    ),
  },
  {
    id: "p1-24", part: "learning", many: true, from: P.knn,
    statement: <>Which are true for <M>k</M>-nearest neighbours?</>,
    options: opts(<>With <M>{r`k = 1`}</M>, every training row is classified correctly, as long as no two rows lie in the same place.</>, <>If one feature is written in grams instead of kilograms, predictions can change.</>, <>A larger <M>k</M> makes the boundary more ragged.</>, <>Nearly all of the work is done during training.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>This method <strong>stores</strong> the rows and asks the nearest ones when a question comes. So everything depends on distances, and on how many neighbours vote.</>}
        choices={[
          <>The nearest neighbour of a training row is the row itself.</>,
          <>In grams the feature is a thousand times as large, and it alone decides who’s near.</>,
          <>The wrong way round: more votes make the boundary smoother.</>,
          <>Training only stores the rows. The work comes with every question.</>,
        ]}
        right="A, B"
        check={<>B is why you scale features before you measure any distance. And A is why the training error says nothing here.</>}
      />
    ),
  },
  {
    id: "p1-25", part: "data", many: true, from: [P.forms, P.split],
    statement: <>A table has the columns A, B and C, and the only dependency is <Fds>{"A -> B"}</Fds>. Which are true?</>,
    options: opts("It’s in second normal form.", "AC is its only candidate key.", "You can split it into AB and AC without losing information.", "If A → C held as well, it would be in Boyce-Codd normal form."),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>First the keys. C is on no right side, so it’s in every key. A isn’t either. So AC, and it gives B. Then test the normal forms from below, and the split by its shared column.</>}
        choices={[
          <>B depends on A, only a <strong>part</strong> of the key AC. That breaks second normal form.</>,
          <>A and C are in every key, and together they give everything.</>,
          <>The parts share A, and A is a key of AB. So nothing is lost.</>,
          <>Then A alone gives everything. The only left side is a key.</>,
        ]}
        right="B, C, D"
        check={<>After the split of C, both parts are in Boyce-Codd normal form: in AB the key is A, and in AC no rule is left. So that’s the repair for A.</>}
      />
    ),
  },
  {
    id: "p1-26", part: "code", many: true, from: P.heaps,
    statement: <>Which of these arrays are max-heaps?</>,
    options: opts(<code>[20, 15, 18, 8, 10, 17, 6]</code>, <code>[20, 18, 15, 17, 19, 9, 3]</code>, <code>[9, 9, 5, 1, 9, 5, 2]</code>, <code>[30, 12, 25, 9, 13, 24, 7]</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>In a <strong>max-heap</strong> no child is larger than its parent. With places counted from 0, the children of place i are at 2i + 1 and 2i + 2. With 7 numbers only the places 0, 1 and 2 are parents.</>}
        choices={[
          <>20 over 15 and 18. 15 over 8 and 10. 18 over 17 and 6. All fine.</>,
          <>18 has the children 17 and 19. The 19 is larger than its parent, so it’s no max-heap.</>,
          <>9 over 9 and 5. 9 over 1 and 9. 5 over 5 and 2. Equal numbers are allowed.</>,
          <>12 has the children 9 and 13. The 13 is larger than its parent, so it’s no max-heap.</>,
        ]}
        right="A, C"
        check={<>A heap needn’t be sorted: in the first, 8 stands before 10 and 17. Only parents and children are compared, never brothers.</>}
      />
    ),
  },
  {
    id: "p1-27", part: "reasoning", many: true, from: P.entail,
    statement: <>You know <Fo>{"P -> Q"}</Fo> and <Fo>{"Q -> ~P"}</Fo>. Which of these follow?</>,
    options: opts(<Fo>{"~P"}</Fo>, <Fo>{"~Q"}</Fo>, <Fo>{"P -> R"}</Fo>, <Fo>{"~P -> Q"}</Fo>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Suppose <M>{r`P`}</M> were true. Then <M>{r`Q`}</M> would be true, by the first sentence, and then <M>{r`P`}</M> false, by the second. That can’t be. So <M>{r`P`}</M> is false in <strong>every</strong> world that’s left. <M>{r`Q`}</M> is free.</>}
        choices={[
          <>Follow the arrows: <M>{r`P`}</M> would give <M>{r`Q`}</M>, and <M>{r`Q`}</M> would give <Alg>{"~P"}</Alg>. So if <M>{r`P`}</M> were true, it would also be false. That can’t be, so <M>{r`P`}</M> is false.</>,
          <><M>{r`P`}</M> is false, and then both arrows hold, whether <M>{r`Q`}</M> is true or false. So nothing follows about <M>{r`Q`}</M>.</>,
          <>We found that <M>{r`P`}</M> is false. An arrow with a false left side is always true, whatever stands on the right. So it follows.</>,
          <>We found that <M>{r`P`}</M> is false, so the left side <Alg>{"~P"}</Alg> is true. But <M>{r`Q`}</M> may be false, and then the arrow is broken. So it doesn’t follow.</>,
        ]}
        right="A, C"
        check={<>Two worlds are left: “P false, Q true” breaks B, and “P false, Q false” breaks D. A and C hold in both.</>}
      />
    ),
  },
  {
    id: "p1-28", part: "algebra", many: true, from: P.basis,
    statement: <>You&rsquo;re given four vectors in <M>{r`\mathbb R^3`}</M>. What&rsquo;s certain, whatever they are?</>,
    options: opts("They’re linearly dependent.", "Some three of them are a basis.", "At least one of them is a combination of the other three.", "Every one of them is a combination of the other three."),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>More vectors than dimensions are always <strong>dependent</strong>. And dependent means: <strong>some</strong> combination with not all factors 0 gives the zero vector. So at least one can be written by the others, but not necessarily each.</>}
        choices={[
          <>In three dimensions at most three vectors can be independent. With a fourth, there’s always one that can be mixed from the others.</>,
          <>Take four multiples of one and the same vector. Then any three of them lie on one line and are no basis.</>,
          <>Dependent means that some mix gives 0 without all factors being 0. Take a vector whose factor isn’t 0 and solve for it. Then it’s a mix of the others.</>,
          <>Take (1, 0, 0), (0, 1, 0), (1, 1, 0) and (0, 0, 1). The last one isn’t a combination of the others.</>,
        ]}
        right="A, C"
        check={<>The words “some”, “at least one” and “every” decide here. In the example for D the first three depend on each other, and the fourth has nothing to do with it.</>}
      />
    ),
  },
  // ---- one mark: a number
  {
    id: "p1-29", part: "probability", from: P.binom,
    statement: <>A quiz has 5 questions with 4 choices each, and one choice is right. Somebody guesses every answer. How likely is it that at least 4 are right? Give three decimals.</>,
    answer: r`0.016`, verify: "0.016",
    solution: (
      <Solve
        idea={<>Guessing 5 questions is a <strong>binomial</strong> experiment: 5 tries, each right with <M>{r`\frac14`}</M>. “At least 4” means exactly 4 or exactly 5. Add the two.</>}
        steps={[
          { do: <>Exactly 4: choose which 4 are right.</>, math: r`\binom54 \left(\frac14\right)^4 \cdot \frac34 = 5 \cdot \frac{3}{1024} = \frac{15}{1024}` },
          { do: <>Exactly 5: all five guesses are right.</>, math: r`\left(\frac14\right)^5 = \frac{1}{1024}` },
          { do: <>Exactly 4 gave <M>{r`\frac{15}{1024}`}</M>. Add both.</>, math: r`\frac{16}{1024} = \frac{1}{64} \approx 0.016` },
        ]}
        check={<>On average there are 1.25 right answers, with a standard deviation of about 0.97. Four are nearly three standard deviations away. So a small number is just what you’d expect.</>}
      />
    ),
  },
  {
    id: "p1-30", part: "probability", from: P.bias,
    statement: <>Single measurements have a standard deviation of 12. How many independent ones do you need, so that their mean has a standard error of 0.5?</>,
    answer: r`576`, verify: "576",
    solution: (
      <Solve
        idea={<>The mean of n independent measurements has the <strong>standard error</strong> <M>{r`\frac{\sigma}{\sqrt n}`}</M>. So set that equal to 0.5 and solve. Don’t forget to square at the end.</>}
        steps={[
          { do: <>The standard error is <M>{r`\frac{12}{\sqrt n}`}</M>. Set it to 0.5, and solve for <M>{r`n`}</M>.</>, math: r`\frac{12}{\sqrt n} = 0.5 \quad\Rightarrow\quad \sqrt n = 24 \quad\Rightarrow\quad n = 576` },
        ]}
        check={<>With 36 measurements the error is <M>{r`\frac{12}{6} = 2`}</M>. To get to a quarter of that you need 16 times as many: <M>{r`16 \cdot 36 = 576`}</M>.</>}
      />
    ),
  },
  {
    id: "p1-31", part: "code", from: P.trees,
    statement: <>In a tree, every node has either no children or exactly three. It has 41 leaves. How many nodes have children?</>,
    answer: r`20`, verify: "20",
    solution: (
      <Solve
        idea={<>Build the tree up from a single leaf. Each time a leaf gets three children, one leaf disappears and three new ones appear. So every inner node adds exactly <strong>two</strong> leaves.</>}
        steps={[
          { do: <>Start with one leaf. Each inner node takes one leaf away and brings three, so 2 more.</>, math: r`1 + 2n = 41 \quad\Rightarrow\quad n = 20` },
        ]}
        check={<>There are <M>{r`20 + 41 = 61`}</M> nodes, so 60 edges. And each inner node has 3 edges below it: <M>{r`3 \cdot 20 = 60`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "p1-32", part: "learning", from: P.dtree,
    statement: <>A split in a decision tree sends 8 rows to the left, 6 of them positive, and 4 rows to the right, all of them negative. What&rsquo;s the Gini impurity after the split, with each side weighted by its size? Give two decimals.</>,
    answer: r`0.25`, verify: "0.25",
    solution: (
      <Solve
        idea={<><strong>Gini</strong> is 1 minus the sum of the squared shares. Work it out for each side, and weight it by the side’s share of all rows. A pure side has 0.</>}
        steps={[
          { do: <>Left: 6 of 8 are positive.</>, math: r`1 - \left(0.75^2 + 0.25^2\right) = 1 - 0.625 = 0.375` },
          { do: <>On the right all rows are negative. That side is pure, so its impurity is</>, math: r`0` },
          { do: <>Weight each side with its share of the rows.</>, math: r`\frac{8}{12} \cdot 0.375 + \frac{4}{12} \cdot 0 = 0.25` },
        ]}
        check={<>Before the split there were 6 of each, with the impurity 0.5. So this split removes half of it.</>}
      />
    ),
  },
  {
    id: "p1-33", part: "learning", from: P.nets,
    statement: <>A small network has the inputs <M>{r`x_1`}</M> and <M>{r`x_2`}</M> and two hidden ReLU units without a bias. The first has the weights (1, −1), the second (−1, 1). The output adds them up. What does it give for (3, 7)?</>,
    answer: r`4`, verify: "4",
    solution: (
      <Solve
        idea={<>Go forwards through the network. First the sum of each hidden unit. Then <strong>ReLU</strong>: a negative number becomes 0, a positive one stays. Then the output adds up.</>}
        steps={[
          { do: <>The first unit: multiply, add, and cut off below 0.</>, math: r`3 - 7 = -4 \quad\to\quad 0` },
          { do: <>The second unit in the same way.</>, math: r`-3 + 7 = 4 \quad\to\quad 4` },
          { do: <>The output adds the two.</>, math: r`0 + 4 = 4` },
        ]}
        check={<>Whatever the input is, one unit is silent and the other gives the gap. So this network computes <M>{r`|x_1 - x_2|`}</M>, here <M>{r`|3 - 7| = 4`}</M>. No linear model can do that.</>}
      />
    ),
  },
  {
    id: "p1-34", part: "data", from: P.bins,
    statement: <>The values 5, 7, 8, 12, 15, 16, 21, 22 and 30 go into three bins with equally many values. Then each value is replaced by the mean of its bin. What does 15 become? Give two decimals.</>,
    answer: r`14.33`, verify: "14.33",
    solution: (
      <Solve
        idea={<>“Equally many values” means <strong>equal depth</strong>. So count: nine values in three bins make three for each. The list is sorted already. Then take the mean of the bin that holds 15.</>}
        steps={[
          { do: <>Cut the sorted values into three groups of three, and take the mean of each.</>, why: <><RowTable cols="bin values mean" rows="1 5,_7,_8 6.67 | 2 12,_15,_16 14.33 | 3 21,_22,_30 24.33" /><MathBlock tight>{r`\frac{12 + 15 + 16}{3} = \frac{43}{3} \approx 14.33`}</MathBlock></> },
        ]}
        check={<>With bins of equal <strong>width</strong> the borders would be 13.33 and 21.67. Then 15 would share a bin with 16 and 21 and become 17.33. So read carefully which of the two is asked for.</>}
      />
    ),
  },
  {
    id: "p1-35", part: "calculus", from: P.peaks,
    statement: <>What&rsquo;s the smallest value of <M>{r`x + \dfrac{4}{x^2}`}</M> for <M>{r`x > 0`}</M>?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<>For a smallest value set the derivative to 0. Then make sure that it’s a minimum. And read the question: it asks for the <strong>value</strong>, not for the place.</>}
        steps={[
          { do: <>At the smallest value the slope is 0. Differentiate, and solve.</>, math: r`1 - \frac{8}{x^3} = 0 \quad\Rightarrow\quad x^3 = 8 \quad\Rightarrow\quad x = 2` },
          { do: <>Put 2 into the function.</>, math: r`2 + \frac{4}{2^2} = 2 + 1 = 3` },
        ]}
        check={<>The second derivative <M>{r`\frac{24}{x^4}`}</M> is positive everywhere, so it’s a minimum. And next to it: at 1 the value is 5, at 3 it’s 3.44. Both are larger.</>}
      />
    ),
  },

  // ---- two marks: one right choice
  {
    id: "p1-36", part: "probability", from: P.joint,
    statement: <>Two variables have the joint density <M>{r`f(x, y) = cx`}</M> for <M>{r`0 < y < x < 1`}</M>, and 0 elsewhere. What&rsquo;s <M>{r`P(X + Y < 1)`}</M>?</>,
    options: opts(<M>{r`\tfrac14`}</M>, <M>{r`\tfrac38`}</M>, <M>{r`\tfrac12`}</M>, <M>{r`\tfrac58`}</M>),
    verify: "B",
    solution: (
      <Solve
        idea={<>First find c: the whole probability is 1. Then integrate over the part of the triangle in which <M>{r`x + y < 1`}</M>. For a fixed x ask: how long is the piece that y may run over?</>}
        steps={[
          { do: <>For a given x, y runs from 0 to x.</>, math: r`\int_0^1 cx \cdot x\,dx = \frac c3 = 1 \quad\Rightarrow\quad c = 3` },
          { do: <>With <M>{r`y < 1 - x`}</M> as well the piece has the length x up to <M>{r`x = \frac12`}</M>, and <M>{r`1 - x`}</M> after that.</>, math: r`3\int_0^{1/2} x^2\,dx = \frac18, \qquad 3\int_{1/2}^1 x(1 - x)\,dx = \frac14` },
          { do: <>Add the two pieces.</>, math: r`\frac18 + \frac14 = \frac38` },
        ]}
        check={<>The line <M>{r`x + y = 1`}</M> cuts the triangle into two halves of equal size. But the density is larger on the right. So the left half must get less than <M>{r`\frac12`}</M>. It does.</>}
      />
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
    solution: (
      <Solve
        idea={<>Don’t trace it. Each call splits n into two parts that add up to n, until only ones are left. So ask: how many ones are there at the end, and how many <strong>splits</strong> does that take? Every split adds 1.</>}
        steps={[
          { do: <>At the end there are 100 ones, and each returns 1.</>, math: r`100` },
          { do: <>To cut 100 into 100 pieces you need</>, math: r`99 \text{ splits}` },
          { do: <>Every cut adds 1 as well. So add the ones and the cuts.</>, math: r`100 + 99 = 199` },
        ]}
        check={<>Test small numbers: <M>{r`f(2) = 1 + 1 + 1 = 3`}</M> and <M>{r`f(3) = 1 + 3 + 1 = 5`}</M>. It’s always <M>{r`2n - 1`}</M>. How the parts are cut doesn’t matter.</>}
      />
    ),
  },
  {
    id: "p1-38", part: "learning", from: P.kmeans,
    statement: <><M>k</M>-means with two clusters runs on the numbers 1, 2, 4, 9 and 11. The centres start at 1 and 2. Where do they end?</>,
    options: opts("1 and 6.5", "1.5 and 8", <><M>{r`\tfrac73`}</M> and 10</>, "2 and 10"),
    verify: "C",
    solution: (
      <Solve
        idea={<>On a line the border between two centres is their midpoint. So each round is: border, groups, means. Go on until nobody changes sides. The wrong choices are the stops on the way.</>}
        steps={[
          { do: <>In each round, every number goes to the nearer centre, and then the centres move to the means.</>, why: <><RowTable cols="centres border groups means" rows="1,_2 1.5 1_/_2,4,9,11 1,_6.5 | 1,_6.5 3.75 1,2_/_4,9,11 1.5,_8 | 1.5,_8 4.75 1,2,4_/_9,11 7/3,_10" /></> },
          { do: <>The next border lies between 4 and 9, so nothing changes any more.</>, math: r`\frac73 \text{ and } 10` },
        ]}
        check={<><M>{r`\frac{7/3 + 10}{2} \approx 6.2`}</M>. 4 is to the left and 9 to the right. So it has really stopped.</>}
      />
    ),
  },
  {
    id: "p1-39", part: "learning", from: P.pca,
    statement: <>The data has the mean (1, 1) and the covariance matrix <M>{r`\begin{pmatrix}5&2\\2&2\end{pmatrix}`}</M>. What&rsquo;s the score of the point (4, −1) on the first principal component? Take the direction whose first entry is positive.</>,
    options: opts(<M>{r`\tfrac{4}{\sqrt5}`}</M>, <M>{r`\tfrac{7}{\sqrt5}`}</M>, <M>{r`\tfrac{8}{\sqrt5}`}</M>, <M>4</M>),
    verify: "A",
    solution: (
      <Solve
        idea={<>Three steps: the eigenvalues of the covariance matrix, the direction of the <strong>larger</strong> one with length 1, and then the score: take the mean away, and form the dot product.</>}
        steps={[
          { do: <>Trace 7 and determinant <M>{r`10 - 4 = 6`}</M>.</>, math: r`\lambda = 6 \text{ and } 1` },
          { do: <>For 6, the first row says <M>{r`5a + 2b = 6a`}</M>, so <M>{r`a = 2b`}</M>.</>, math: r`\frac{1}{\sqrt5}(2, 1)` },
          { do: <>Take the mean away, then the dot product.</>, math: r`(4, -1) - (1, 1) = (3, -2), \qquad \frac{3 \cdot 2 - 2 \cdot 1}{\sqrt5} = \frac{4}{\sqrt5}` },
        ]}
        check={<>The direction: <M>{r`5 \cdot 2 + 2 \cdot 1 = 12 = 6 \cdot 2`}</M>. Right. If you forget the mean, you get <M>{r`\frac{7}{\sqrt5}`}</M>, and without the length 1 you get 4. Both are among the choices.</>}
      />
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
    solution: (
      <Solve
        idea={<>A left join keeps every team, with NULL if no player fits. The question is <strong>where</strong> the condition stands. In WHERE it runs after the join and throws the NULL rows out. In ON it decides who counts as a partner, and the team stays.</>}
        steps={[
          { do: <>First query: Green has no player, so its row has NULL for the goals. <code>{"NULL > 2"}</code> isn’t true. The row is thrown out. Red and Blue are left.</>, math: r`2` },
          { do: <>Second query: the condition belongs to the join. Green finds nobody and stays, with the count 0.</>, math: r`3` },
        ]}
        check={<>Player 5 has no team and never shows up in either. Remember: a condition on the right-hand table in WHERE turns a left join into an inner one.</>}
      />
    ),
  },
  {
    id: "p1-41", part: "data", from: P.forms,
    statement: <>A table has the columns A, B, C, D and E, and the dependencies <Fds>{"AB -> CD, D -> B, C -> E"}</Fds>. What&rsquo;s the highest normal form it&rsquo;s in?</>,
    options: opts("first", "second", "third", "Boyce-Codd"),
    verify: "B",
    solution: (
      <Solve
        idea={<>First all keys, then the <strong>prime</strong> columns (those in some key), then test the forms from below. Third form forgives a left side that’s no superkey if the right side is prime.</>}
        steps={[
          { do: <>A is on no right side. AB gives C and D, and then E. AD gives B, and then everything. So the keys are AB and AD. Prime: A, B, D.</> },
          { do: <>Does an ordinary column (C or E) depend on <strong>part</strong> of a key? A, B and D alone give nothing of that. So second form holds.</> },
          { do: <>C → E: C is no superkey, and E isn’t prime. So third form fails.</>, math: r`\text{second}` },
        ]}
        check={<>And D → B? D is no superkey, but B is prime, so third form doesn’t mind it. If you’d missed the key AD, you’d have thought that D → B is the problem.</>}
      />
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
      <Solve
        idea={<>Eliminate x. If two of the left sides then become the same (up to a factor), the right sides must fit as well. That gives a condition on k.</>}
        steps={[
          { do: <>Second row minus twice the first, and third minus the first.</>, math: r`-3y - 3z = k + 2, \qquad -6y - 6z = k^2 + 1` },
          { do: <>The second left side is twice the first. So the right sides must be too.</>, math: r`k^2 + 1 = 2(k + 2) \quad\Rightarrow\quad k^2 - 2k - 3 = 0` },
          { do: <>Bring everything to one side, and factor.</>, math: r`(k - 3)(k + 1) = 0 \quad\Rightarrow\quad k = 3 \text{ or } k = -1` },
        ]}
        check={<>For <M>{r`k = -1`}</M> take <M>{r`z = 0`}</M>: then <M>{r`y = -\frac13`}</M> and <M>{r`x = -\frac13`}</M>. The third equation: <M>{r`-\frac13 + \frac43 = 1 = k^2`}</M>. Right. For these two values there are infinitely many solutions.</>}
      />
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
    solution: (
      <Solve
        idea={<>In each <strong>row</strong> of a table the three chances add up to 1, so two numbers are enough. The number of rows is the product of the parents’ numbers of values.</>}
        steps={[
          { do: <>Rows: A and B have one each, C has <M>{r`3 \cdot 3`}</M>, D has 3.</>, math: r`1 + 1 + 9 + 3 = 14` },
          { do: <>Three chances in a row add up to 1. So only two of them are free.</>, math: r`2 \cdot 14 = 28` },
        ]}
        check={<>The other choices show the usual slips: 14 counts only the rows, 42 counts all numbers, also those that follow. And 80 is what the full joint table needs: <M>{r`3^4 - 1`}</M>.</>}
      />
    ),
  },
  {
    id: "p1-44", part: "calculus", from: P.smooth,
    statement: <>At how many places in the interval <M>{r`(-10, 10)`}</M> is <M>{r`f(x) = x\,|\sin x|`}</M> <em>not</em> differentiable?</>,
    options: opts("0", "3", "6", "7"),
    verify: "C",
    solution: (
      <Solve
        idea={<>The absolute value makes a corner where the sine <strong>changes its sign</strong>: at the multiples of <M>{r`\pi`}</M>. But then look at 0 separately, because there the factor x is 0 as well.</>}
        steps={[
          { do: <>The multiples of <M>{r`\pi`}</M> between −10 and 10: 0, ±3.14, ±6.28, ±9.42.</>, math: r`7` },
          { do: <>At 0 the slope is the limit of <M>{r`\frac{f(h)}{h}`}</M>.</>, math: r`\frac{h |\sin h|}{h} = |\sin h| \to 0`, why: <>The same from both sides. So there’s no corner at 0.<MathBlock tight>{r`7 - 1 = 6`}</MathBlock></> },
        ]}
        check={<>Near <M>{r`\pi`}</M> the slopes are <M>{r`-\pi`}</M> on the left and <M>{r`+\pi`}</M> on the right. A real corner. At 0 the factor x flattens it.</>}
      />
    ),
  },
  {
    id: "p1-45", part: "probability", from: P.bayes,
    statement: <>Machine A fills 60% of the boxes, and 2% of its screws are bad. Machine B fills 40%, and 5% of its screws are bad. You open one box and test two screws from it. Both are bad. How likely is it that the box came from B?</>,
    options: opts("0.40", "0.63", "0.81", "0.91"),
    verify: "C",
    solution: (
      <Solve
        idea={<><strong>Bayes</strong> with odds: begin with the odds of the two machines, and multiply by the ratio of the chances for each piece of evidence. Both screws come from the same machine, so the ratio counts twice.</>}
        steps={[
          { do: <>At the start B stands to A like 0.4 to 0.6.</>, math: r`\frac46` },
          { do: <>Each bad screw is <M>{r`\frac{0.05}{0.02} = \frac52`}</M> times as likely from B.</>, math: r`\frac46 \cdot \frac52 \cdot \frac52 = \frac{25}{6}` },
          { do: <>The odds are 25 to 6. Turn them into a probability.</>, math: r`\frac{25}{25 + 6} = \frac{25}{31} \approx 0.81` },
        ]}
        check={<>The long way: <M>{r`\frac{0.4 \cdot 0.0025}{0.4 \cdot 0.0025 + 0.6 \cdot 0.0004} = \frac{0.00100}{0.00124} \approx 0.81`}</M>. After only one bad screw it would be <M>{r`\frac53`}</M>, so 0.63: one of the wrong choices.</>}
      />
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
    solution: (
      <Solve
        idea={<>Follow Dijkstra step by step. It settles the place with the smallest number for good. With a <strong>negative</strong> arrow a settled place may turn out to be cheaper later, and that’s too late.</>}
        steps={[
          { do: <>Always take the node with the smallest number from the queue, and look along its arrows.</>, why: <><RowTable cols="takes distance then" rows="S 0 A_gets_4,_B_gets_6 | A 4 C_gets_5 | C 5 nothing | B 6 A_would_be_3,_but_it's_final" /></> },
          { do: <>The true distances: A over B costs <M>{r`6 - 3 = 3`}</M>, and C then costs 4.</> },
          { do: <>Wrong are A (4 in place of 3) and C (5 in place of 4).</>, math: r`2` },
        ]}
        check={<>The mistake at A spreads to everything that was reached through A. With negative arrows use Bellman-Ford.</>}
      />
    ),
  },
  // ---- two marks: several can be right
  {
    id: "p1-47", part: "probability", many: true, from: [P.cdf, P.dens],
    statement: <>A random variable has the CDF <M>{r`F(x) = 1 - \tfrac{1}{x^2}`}</M> for <M>{r`x \ge 1`}</M>, and 0 below. Which are true?</>,
    options: opts("Its median is 2.", "Its mean is 2.", "Its variance isn’t finite.", <><M>{r`P(X > 4 \mid X > 2) = \tfrac14`}</M></>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>From the CDF you get everything. The density is its derivative. The median is where F is <M>{r`\frac12`}</M>. For mean and variance integrate, and watch whether the integral is <strong>finite</strong>.</>}
        choices={[
          <>Where is F equal to <M>{r`\frac12`}</M>? <M>{r`\frac{1}{x^2} = \frac12`}</M> gives <M>{r`x^2 = 2`}</M>, so <M>{r`x = \sqrt2`}</M>. That’s about 1.41, not 2.</>,
          <>The density is <M>{r`\frac{2}{x^3}`}</M>, and <M>{r`\int_1^\infty \frac{2}{x^2}\,dx = 2`}</M>.</>,
          <><M>{r`\int_1^\infty \frac2x\,dx`}</M> grows without end. So the mean of the squares isn’t finite.</>,
          <>“Above 4” is a part of “above 2”, so divide the two chances: <M>{r`\frac{P(X > 4)}{P(X > 2)} = \frac{1/16}{1/4} = \frac14`}</M>.</>,
        ]}
        right="B, C, D"
        check={<>The mean, 2, lies well above the median, 1.41. That fits a density with a long tail on the right. And that tail is what makes the variance infinite.</>}
      />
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
    solution: (
      <Solve
        idea={<>Draw the lists as boxes and the names as arrows. <code>b = a</code> is a second name, <code>a[:]</code> a copy. <code>+=</code> changes the list itself. <code>a = a + …</code> builds a <strong>new</strong> list and moves only the name a.</>}
        steps={[
          { do: <>Go line by line, and note which list each name stands for.</>, why: <><RowTable cols="line a b c" rows="first_three 1,2 1,2 1,2 | b_+=_[3] 1,2,3 1,2,3 1,2 | a_=_a_+_[4] 1,2,3,4 1,2,3 1,2" /></> },
        ]}
        choices={[
          <><code>b</code> still stands for the old list. <code>b += [3]</code> added the 3 to that very list. So it holds 1, 2 and 3.</>,
          <><code>a = a + [4]</code> builds a new list and gives it the name <code>a</code>. <code>b</code> still stands for the old one. So they’re two different lists.</>,
          <><code>c = a[:]</code> made a copy right at the start, when the list was <code>[1, 2]</code>. Everything after that happened to other lists, so <code>c</code> is unchanged.</>,
          <>The shared list grew to 1, 2, 3. Then <code>a + [4]</code> added a 4 in the new list. So <code>a</code> holds 1, 2, 3 and 4, and that’s four items.</>,
        ]}
        right="A, C, D"
        check={<>At the end there are three different lists. Before the last line <code>a is b</code> would still have been True.</>}
      />
    ),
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
    solution: (
      <Solve
        idea={<><strong>Depth-first</strong>: from each node go on as long as there’s a new neighbour, and only then step back, one node at a time. So at each step the next node must be a neighbour of the <strong>latest</strong> one that still has a new neighbour.</>}
        choices={[
          <>S, A, C, D: a dead end. Back to C, on to B, then E. Fits.</>,
          <>S, A, C, B, E: a dead end. Back to B, to C, then D. Fits.</>,
          <>S, B, E: a dead end. Back to B. It still has the new neighbour C. So A can’t come next.</>,
          <>S, B, C, D: a dead end. Back to C, on to A. Back all the way to B, then E. Fits.</>,
        ]}
        right="A, B, D"
        check={<>In C the search would have to jump from B back to S although B isn’t finished. That’s what breadth-first search does.</>}
      />
    ),
  },
  {
    id: "p1-50", part: "learning", many: true, from: P.logit,
    statement: <>A logistic regression has the log odds <M>{r`x_1 \ln 2 - x_2`}</M> for class 1. Which are true?</>,
    options: opts(<>If <M>{r`x_1`}</M> grows by 1, the odds double.</>, <>If <M>{r`x_1`}</M> grows by 1, the probability doubles.</>, <>The point (0, 0) lies on the decision boundary.</>, <>If you multiply both weights by 10, the boundary stays, but the probabilities change.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><strong>Log odds</strong> are a sum. Taking the exponential turns it into a product: the odds are <M>{r`2^{x_1} e^{-x_2}`}</M>. So a step in a feature <strong>multiplies</strong> the odds. What it does to the probability depends on where you start.</>}
        choices={[
          <>If <M>{r`x_1`}</M> grows by 1, the log odds grow by <M>{r`\ln 2`}</M>. Adding <M>{r`\ln 2`}</M> to the log odds multiplies the odds by <M>{r`e^{\ln 2} = 2`}</M>.</>,
          <>From 0.6 a doubled probability would be 1.2. That can’t be.</>,
          <>There the log odds are 0, so the probability is <M>{r`\frac12`}</M>.</>,
          <>Where the log odds are 0, ten times that is 0 too. Everywhere else they get more extreme.</>,
        ]}
        right="A, C, D"
        check={<>Doubled odds in numbers: 0.6 means odds of 1.5. Doubled that’s 3, so a probability of 0.75.</>}
      />
    ),
  },
  {
    id: "p1-51", part: "data", many: true, from: [P.algebra, P.division],
    statement: <>R and T have the columns <code>a</code> and <code>b</code>, and S has <code>b</code> and <code>c</code>. Which equations hold for all tables?</>,
    options: opts(<Alg>{"σ[a > 3](R ⋈ S) = σ[a > 3](R) ⋈ S"}</Alg>, <Alg>{"π[a](R ∩ T) = π[a](R) ∩ π[a](T)"}</Alg>, <Alg>{"R − (R − T) = R ∩ T"}</Alg>, <Alg>{"π[a](R − T) = π[a](R) − π[a](T)"}</Alg>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>For set expressions look for a small <strong>counterexample</strong> with one row on each side. The danger is the projection: it can make different rows equal.</>}
        choices={[
          <>The condition looks only at R. So you may filter before you join.</>,
          <>Let R hold only (1, 2) and T only (1, 3). They share no row, but both contain a 1.</>,
          <>Take away from R what isn’t in T, and what both share is left.</>,
          <>With the same two tables the left side gives 1, the right side nothing.</>,
        ]}
        right="A, C"
        check={<>A is the most useful rule for fast queries: filter early, join later. And B and D fail for the same reason: after the projection you can’t see any more which rows the ones came from.</>}
      />
    ),
  },
  {
    id: "p1-52", part: "algebra", many: true, from: P.proj,
    statement: <><M>P</M> is the matrix that projects <M>{r`\mathbb R^3`}</M> straight down onto a plane through the origin. Which are true?</>,
    options: opts(<><M>P</M> has an inverse.</>, <>The trace of <M>P</M> is 2.</>, <><M>{r`I - 2P`}</M> is an orthogonal matrix.</>, <><M>{r`P\mathbf x`}</M> is never longer than <M>{r`\mathbf x`}</M>.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>A projection onto a plane leaves vectors <strong>in</strong> the plane alone and sends the perpendicular direction to 0. So its eigenvalues are 1, 1 and 0. Read everything off from that.</>}
        choices={[
          <>The height is lost. An eigenvalue is 0, so there’s no inverse.</>,
          <>The trace is the sum of the eigenvalues. A projection onto a plane has the eigenvalues 1, 1 and 0. So it’s <M>{r`1 + 1 + 0 = 2`}</M>.</>,
          <>Its eigenvalues are −1, −1 and 1: a reflection. <M>{r`(I - 2P)^\top(I - 2P) = I - 4P + 4P = I`}</M>.</>,
          <>That’s Pythagoras: a leg is never longer than the longest side.</>,
        ]}
        right="B, C, D"
        check={<>Take the floor: P keeps the first two coordinates and makes the third 0. Then <M>{r`I - 2P`}</M> turns the signs of the first two. No lengths change.</>}
      />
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
    solution: (
      <Solve
        idea={<>Read the quantifiers from left to right. “Some y for all x”: <strong>one</strong> person for everybody. “For all y some x”: for each one somebody, perhaps a different one each time. Then look into the table.</>}
        choices={[
          <>Is there one whom all three like? Yes, ben: ana, ben and cem all like him.</>,
          <>In words: everybody is liked by somebody. But nobody likes ana. So it’s false.</>,
          <>Is every liking returned? ana likes ben, but ben doesn’t like ana.</>,
          <>Is there somebody who likes nobody but, at most, themselves? Yes, ben again.</>,
        ]}
        right="A, D"
        check={<>A and B use the same words in another order. In D notice the arrow: for all y whom ben doesn’t like, the sentence says nothing and is true.</>}
      />
    ),
  },
  {
    id: "p1-54", part: "calculus", many: true, from: P.taylor,
    statement: <>Let <M>{r`f(x) = x^2 e^{-x^2}`}</M>. Which are true?</>,
    options: opts(<><M>{r`f''(0) = 1`}</M></>, <>The fourth derivative at 0 is −24.</>, <>The fifth derivative at 0 is 0.</>, <>The Taylor series around 0 gives <M>{r`f(x)`}</M> for every <M>x</M>.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Don’t differentiate five times. Put <M>{r`-x^2`}</M> into the <strong>series</strong> of the exponential function and multiply by <M>{r`x^2`}</M>. The number in front of <M>{r`x^k`}</M> is the k-th derivative divided by k!.</>}
        steps={[
          { do: <>Put <M>{r`-x^2`}</M> into the exponential series, and multiply by <M>{r`x^2`}</M>.</>, math: r`x^2 e^{-x^2} = x^2 - x^4 + \frac{x^6}{2} - \cdots` },
        ]}
        choices={[
          <>In front of <M>{r`x^2`}</M> stands 1. That number is the second derivative divided by 2!. So <M>{r`f''(0) = 2! = 2`}</M>, not 1.</>,
          <>In front of <M>{r`x^4`}</M> stands <M>{r`-1`}</M>. That number is the fourth derivative divided by 4!. So the derivative is <M>{r`-4! = -24`}</M>.</>,
          <>The series has only even powers of <M>{r`x`}</M>. In front of <M>{r`x^5`}</M> stands 0, so the fifth derivative at 0 is <M>{r`5! \cdot 0 = 0`}</M>.</>,
          <>The exponential series holds everywhere, and so does this one.</>,
        ]}
        right="B, C, D"
        check={<>The function is even, so every odd derivative at 0 must be 0. That confirms C.</>}
      />
    ),
  },
  // ---- two marks: a number
  {
    id: "p1-55", part: "probability", from: P.orders,
    statement: <>A committee of 4 is chosen from 5 women and 6 men. It needs at least one woman and at least one man. Ada, one of the women, and Bert, one of the men, refuse to sit on it together. How many committees are possible?</>,
    answer: r`274`, verify: "274",
    solution: (
      <Solve
        idea={<>Count <strong>all</strong> committees, and take away those that aren’t allowed. First the ones without a man or without a woman. Then those with both Ada and Bert. Check that nobody is taken away twice.</>}
        steps={[
          { do: <>All, minus only women, minus only men.</>, math: r`\binom{11}{4} - \binom54 - \binom64 = 330 - 5 - 15 = 310` },
          { do: <>With Ada and Bert: the other two are free.</>, math: r`\binom92 = 36` },
          { do: <>Take away the committees with both of them.</>, math: r`310 - 36 = 274` },
        ]}
        check={<>A committee with Ada and Bert has a woman and a man. So none of the 36 was among the 20 taken away before. Nothing is subtracted twice.</>}
      />
    ),
  },
  {
    id: "p1-56", part: "probability", from: P.tci,
    statement: <>16 measurements from a normal distribution have the mean 50 and the sample standard deviation 6. Where does the two-sided 95% confidence interval for the true mean end, at the top? The 97.5% points are 1.96 for the normal distribution, 2.131 for <M>t</M> with 15 degrees of freedom and 2.120 for <M>t</M> with 16. Give two decimals.</>,
    answer: r`53.20`, verify: "53.20",
    solution: (
      <Solve
        idea={<>The interval is mean plus or minus “a factor times the standard error”. The spread is only <strong>estimated</strong> from the sample, so the factor comes from the t distribution, with n − 1 degrees of freedom.</>}
        steps={[
          { do: <>The standard error is the sample standard deviation divided by the root of 16.</>, math: r`\frac{6}{\sqrt{16}} = 1.5` },
          { do: <>With 15 degrees of freedom the factor is 2.131.</>, math: r`50 + 2.131 \cdot 1.5 = 50 + 3.1965 \approx 53.20` },
        ]}
        check={<>With 1.96 it would end at 52.94. The t interval must be a little wider, because 6 is itself only an estimate. The three given factors are there to test whether you pick the right one.</>}
      />
    ),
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
      <Solve
        idea={<>Work out what you’d <strong>expect</strong> if the group didn’t matter: row total times column total, divided by everything. Then add up, over all four cells, the squared difference divided by the expected number.</>}
        steps={[
          { do: <>Altogether 40 yes and 60 no. So each group of 50 would have</>, math: r`\frac{50 \cdot 40}{100} = 20 \text{ yes}, \qquad \frac{50 \cdot 60}{100} = 30 \text{ no}` },
          { do: <>Every cell is off by 10. Square, divide by the expected number, and add.</>, math: r`\frac{10^2}{20} + \frac{10^2}{30} + \frac{10^2}{20} + \frac{10^2}{30} = 5 + \frac{10}{3} + 5 + \frac{10}{3} = \frac{50}{3} \approx 16.67` },
        ]}
        check={<>There’s one degree of freedom, and 3.84 would be enough at the 5% level. 60% yes against 20% yes with 50 people each: that’s far beyond chance.</>}
      />
    ),
  },
  {
    id: "p1-58", part: "code", from: P.bst,
    statement: <>The keys 40, 20, 60, 10, 30, 50, 70, 25 and 35 go into an empty binary search tree, in this order. Then somebody searches for one of the nine keys, each with the same chance. How many nodes does the search look at on average? Give two decimals.</>,
    answer: r`2.78`, verify: "2.78",
    solution: (
      <Solve
        idea={<>Build the tree by inserting one key after the other. A search for a key looks at as many nodes as the key’s <strong>level</strong> (the root is level 1). Then take the average over all nine.</>}
        steps={[
          { do: <>Insert the keys one after the other, and note on which level each ends up.</>, why: <><RowTable cols="level keys number" rows="1 40 1 | 2 20,_60 2 | 3 10,_30,_50,_70 4 | 4 25,_35 2" /></> },
          { do: <>A key on level <M>{r`k`}</M> needs <M>{r`k`}</M> comparisons. Take the average over all nine.</>, math: r`\frac{1 \cdot 1 + 2 \cdot 2 + 4 \cdot 3 + 2 \cdot 4}{9} = \frac{25}{9} \approx 2.78` },
        ]}
        check={<>The first three levels are full, so no tree with 9 nodes does better. 25 and 35 both hang below 30: <M>{r`25 < 30`}</M> on the left, <M>{r`35 > 30`}</M> on the right.</>}
      />
    ),
  },
  {
    id: "p1-59", part: "code", from: P.merge,
    statement: <>Five sorted lists have the lengths 8, 12, 15, 25 and 40. They&rsquo;re merged two at a time until one list is left. Merging lists of lengths <M>m</M> and <M>n</M> costs <M>{r`m + n`}</M> steps. What&rsquo;s the smallest total cost?</>,
    answer: r`215`, verify: "215",
    solution: (
      <Solve
        idea={<>What’s merged early gets copied again in every later merge. So let the <strong>short</strong> lists go first: always merge the two shortest that are left.</>}
        steps={[
          { do: <>Always merge the two shortest lists that are left.</>, math: r`\begin{gathered}8 + 12 = 20\\ 15 + 20 = 35\\ 25 + 35 = 60\\ 40 + 60 = 100\end{gathered}` },
          { do: <>Add up the costs of the four merges.</>, math: r`20 + 35 + 60 + 100 = 215` },
        ]}
        check={<>Count how often each list is copied: 8 and 12 four times, 15 three times, 25 twice, 40 once. <M>{r`80 + 45 + 50 + 40 = 215`}</M>. It’s the same tree that Huffman builds for a code.</>}
      />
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
      <Solve
        idea={<>The value has two parts: half the squared length of <M>{r`\mathbf w`}</M>, and C times the sum of the <strong>losses</strong>. The loss of a point is 0 if label times score is at least 1, and otherwise what’s missing to 1.</>}
        steps={[
          { do: <>Point by point. The score is <M>{r`x_1 + 2x_2 - 3`}</M>.</>, why: <><RowTable cols="point label score product loss" rows="(2,_1) + 1 1 0 | (1,_1) + 0 0 1 | (0,_1) − -1 1 0 | (1,_2) − 2 -2 3" /></> },
          { do: <>Work out the two parts of the goal.</>, math: r`\frac12 (1^2 + 2^2) = 2.5, \qquad 0.5 \cdot (0 + 1 + 0 + 3) = 2` },
          { do: <>Add them.</>, math: r`2.5 + 2 = 4.5` },
        ]}
        check={<>The second point lies exactly on the boundary, and that costs 1. The fourth is on the wrong side, so its loss must be above 1. It’s 3.</>}
      />
    ),
  },
  {
    id: "p1-61", part: "learning", from: P.line,
    statement: <>A line is fitted by least squares to the points (0, 1), (2, 3) and (4, 11). What&rsquo;s <M>{r`R^2`}</M>? Give two decimals.</>,
    answer: r`0.89`, verify: "0.89",
    solution: (
      <Solve
        idea={<>Fit the line, work out the residuals, and compare their squares with the squared distances from the mean. <M>{r`R^2`}</M> is 1 minus this fraction.</>}
        steps={[
          { do: <>The means are 2 and 5. The slope.</>, math: r`\frac{(-2)(-4) + 0 \cdot (-2) + 2 \cdot 6}{4 + 0 + 4} = \frac{20}{8} = 2.5` },
          { do: <>The line passes through (2, 5). So the predictions are 0, 5 and 10, the residuals 1, −2 and 1.</>, math: r`1 + 4 + 1 = 6` },
          { do: <>The squared distances from the mean.</>, math: r`16 + 4 + 36 = 56` },
          { do: <><M>{r`R^2`}</M> is 1 minus the squared residuals, divided by the squared distances from the mean.</>, math: r`1 - \frac{6}{56} \approx 0.89` },
        ]}
        check={<>The residuals add up to 0. And <M>{r`R^2`}</M> is the squared correlation: <M>{r`\frac{20^2}{8 \cdot 56} = \frac{400}{448} \approx 0.89`}</M>.</>}
      />
    ),
  },
  {
    id: "p1-62", part: "data", from: P.files,
    statement: <>A sorted file has 100,000 records of 120 bytes each. A block has 4,096 bytes, and no record may be cut in two. How many blocks does a binary search for one key read at most?</>,
    answer: r`12`, verify: "12",
    solution: (
      <Solve
        idea={<>A binary search on a disk reads <strong>blocks</strong>, not records. So first find out how many records fit into a block (round down) and how many blocks there are (round up). Then count the halvings.</>}
        steps={[
          { do: <>First see how many whole records fit into a block.</>, math: r`\left\lfloor \frac{4096}{120} \right\rfloor = 34` },
          { do: <>Divide the records by that, and round up.</>, math: r`\left\lceil \frac{100000}{34} \right\rceil = 2942` },
          { do: <>Each read halves what’s left. So find the power of 2 that covers all blocks.</>, math: r`2^{11} = 2048 < 2942 \le 4096 = 2^{12} \quad\Rightarrow\quad 12` },
        ]}
        check={<>Over single records it would be 17. But once a block has been read, searching inside it costs no more reads. That’s why the 17 is wrong here.</>}
      />
    ),
  },
  {
    id: "p1-63", part: "algebra", from: P.svd,
    statement: <>What&rsquo;s the largest singular value of <M>{r`A = \begin{pmatrix}7&5\\1&5\end{pmatrix}`}</M>, divided by the smallest?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<>The <strong>singular values</strong> of A are the square roots of the eigenvalues of <M>{r`A^\top A`}</M>. For a symmetric matrix with equal numbers on the diagonal you can read them off: diagonal plus and minus the other entry.</>}
        steps={[
          { do: <>The singular values come from <M>{r`A^\top A`}</M>. So multiply first.</>, math: r`A^\top A = \begin{pmatrix} 49 + 1 & 35 + 5 \\ 35 + 5 & 25 + 25 \end{pmatrix} = \begin{pmatrix} 50 & 40 \\ 40 & 50 \end{pmatrix}` },
          { do: <>With equal diagonal entries, the eigenvalues are that entry plus and minus the other one.</>, math: r`50 + 40 = 90, \qquad 50 - 40 = 10` },
          { do: <>The quotient of the roots.</>, math: r`\sqrt{\frac{90}{10}} = 3` },
        ]}
        check={<>The product of the singular values must be the determinant in size: <M>{r`|35 - 5| = 30`}</M>, and <M>{r`\sqrt{90 \cdot 10} = 30`}</M>. If you forget the root, you get 9.</>}
      />
    ),
  },
  {
    id: "p1-64", part: "algebra", from: P.rank,
    statement: <><M>A</M> is a 5 by 7 matrix with rank 4, and <M>B</M> is a 7 by 6 matrix with <M>{r`AB = 0`}</M>. What&rsquo;s the largest rank that <M>B</M> can have?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<><M>{r`AB = 0`}</M> says that A sends every <strong>column</strong> of B to 0. So all columns of B lie in the null space of A. The rank of B can’t be larger than the dimension of that space.</>}
        steps={[
          { do: <>The dimension of the null space.</>, math: r`7 - 4 = 3` },
          { do: <>So at most three independent columns.</>, math: r`3` },
        ]}
        check={<>Can it be reached? Take a basis of the null space as the first three columns of B and fill the other three with zeros. Then the rank is 3. The 5 rows of A don’t matter here.</>}
      />
    ),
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
      <Solve
        idea={<><strong>Greedy</strong> search looks only at the estimates and forgets what it pays. <strong>A-star</strong> (A*) with estimates that are never too high finds the cheapest way. So for A* you may simply look for the cheapest way yourself.</>}
        steps={[
          { do: <>Greedy: from S to B (5 is less than 6), from B to D (2 is less than 4), then G.</>, math: r`3 + 5 + 3 = 11` },
          { do: <>Write down all ways to G with their costs. A* finds the cheapest.</>, why: <><RowTable cols="way cost" rows="S_A_C_G 2_+_4_+_4_=_10 | S_B_C_G 3_+_2_+_4_=_9 | S_B_D_G 11" /><MathBlock tight>{r`9`}</MathBlock></> },
          { do: <>Greedy search found the way for 11, and A* the one for 9.</>, math: r`11 - 9 = 2` },
        ]}
        check={<>At B, A* compares D with <M>{r`8 + 2 = 10`}</M> and C with <M>{r`5 + 4 = 9`}</M>, and takes C. The <M>{r`g`}</M> saves it from the mistake.</>}
      />
    ),
  },
];
