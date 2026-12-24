import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Alg, Fds, RowTable, Tables } from "@/components/dbDraw";
import { GraphDraw } from "@/components/drawings";
import { Fo } from "@/components/logicDraw";
import { Ind, NetDraw, NetTables } from "@/components/netDraw";
import type { PaperQuestion } from "@/lib/paper";
import { P } from "./pages";

// Timed paper two. The place in the list decides the marks (lib/paper.ts): 1 to 5 and 11 to 35 carry one, the rest two.
// Inside each stretch: one right choice, then several, then numbers. Recomputed in scripts/alg_cases/paper2.py.
const r = String.raw;
const LIME = "var(--c-fundamentals)";

export const PAPER_TWO: PaperQuestion[] = [
  // ---- aptitude: 5 with one mark, 5 with two
  {
    id: "p2-1", part: "aptitude",
    statement: <>Which pair belongs together in the same way as <em>drought : rain</em>?</>,
    options: opts("flood : water", "desert : sand", "famine : food", "harvest : grain"),
    verify: "C",
    solution: <p>A drought is a time without rain, and a famine is a time without food. In the other pairs, there&rsquo;s plenty of the second thing. <strong>Check:</strong> say it as one sentence, &ldquo;too little ___ causes a ___&rdquo;. It works for both pairs, and for no other.</p>,
  },
  {
    id: "p2-2", part: "aptitude",
    statement: <>A train is 240 m long and passes a signal post in 12 seconds. How long does it need to pass a platform of 360 m, at the same speed?</>,
    options: opts("18 seconds", "24 seconds", "30 seconds", "36 seconds"),
    verify: "C",
    solution: <p>Passing the post means moving by its own length: <M>{r`240 / 12 = 20`}</M> metres each second. For the platform, it has to move by the platform <em>and</em> its own length: <M>{r`600 / 20 = 30`}</M>. <strong>Check:</strong> after 18 seconds, only the front has reached the end of the platform.</p>,
  },
  {
    id: "p2-3", part: "aptitude",
    statement: <>Which number comes next? 3, 7, 16, 35, 74, …</>,
    options: opts("148", "150", "153", "155"),
    verify: "C",
    solution: <p>Each number is twice the one before, plus 1, then plus 2, plus 3, plus 4. Next: <M>{r`2 \cdot 74 + 5 = 153`}</M>. <strong>Check:</strong> the gaps 4, 9, 19 and 39 follow a rule of their own: twice the last one, plus 1. The next gap is 79, and <M>{r`74 + 79 = 153`}</M>.</p>,
  },
  {
    id: "p2-4", part: "aptitude",
    statement: <>Two people stand for election. The loser gets 44% of the valid votes and is 360 votes behind. How many valid votes were there?</>,
    options: opts("818", "1,500", "2,800", "3,000"),
    verify: "D",
    solution: <p>The winner has 56%, so the lead is 12% of all votes: <M>{r`360 / 0.12 = 3000`}</M>. <strong>Check:</strong> 1,680 against 1,320 is a lead of 360. If you divide by 44%, you get 818, but 360 isn&rsquo;t what the loser got.</p>,
  },
  {
    id: "p2-5", part: "aptitude",
    statement: <>On a die, opposite faces add up to 7. It lies in front of you with the 1 on top, the 2 facing you and the 3 on the right. You tip it over its right edge, and then once away from you. What&rsquo;s on top now?</>,
    options: opts("2", "3", "4", "5"),
    verify: "A",
    solution: <p>Tipped to the right, the left face comes up. That&rsquo;s the 4, because the 3 was on the right. The 2 still faces you. Tipped away from you, the face in front comes up: the 2. <strong>Check:</strong> the first move doesn&rsquo;t touch the front or the back. So whichever face looks at you decides the answer, and the 4 is only the stop on the way.</p>,
  },
  {
    id: "p2-6", part: "aptitude",
    statement: <>In March, a bus company cut all its fares by half. In April it carried 30% more passengers than in February. The manager said: &ldquo;The cheap fares brought us new passengers, and we&rsquo;ll earn more.&rdquo; What follows from the numbers?</>,
    options: opts("In April, the company took less money from fares than in February.", "The cheap fares brought the new passengers.", "People travelled more often in April than in February.", "The company made a loss in April."),
    verify: "A",
    solution: <p>1.3 times as many passengers at half the price bring <M>{r`1.3 \cdot 0.5 = 0.65`}</M> of the money. That&rsquo;s all the numbers say. The passengers may have come for another reason, such as better weather. Whether they were new people or the same ones travelling more often isn&rsquo;t said either, and nothing is known about costs. <strong>Check:</strong> to earn as much as before, the company would need twice as many passengers.</p>,
  },
  {
    id: "p2-7", part: "aptitude",
    statement: <>A vessel holds 40 litres of milk. 8 litres are taken out and replaced by water. After stirring, the same is done once more. How much milk is left?</>,
    options: opts("24 litres", "25.6 litres", "27.2 litres", "32 litres"),
    verify: "B",
    solution: <p>Each time, a fifth of the mixture goes, and with it a fifth of the milk. So four fifths stay, twice: <M>{r`40 \cdot 0.8^2 = 25.6`}</M>. <strong>Check:</strong> the second scoop holds only <M>{r`0.8 \cdot 8 = 6.4`}</M> litres of milk: <M>{r`40 - 8 - 6.4 = 25.6`}</M>. With 24, the second scoop would have been pure milk.</p>,
  },
  {
    id: "p2-8", part: "aptitude",
    statement: <>P, Q, R and S each give a talk, one a day from Monday to Thursday. R speaks neither on Monday nor on Thursday. P speaks before R. S speaks on the day right after Q. Who speaks on Wednesday?</>,
    options: opts("P", "Q", "R", "S"),
    verify: "B",
    solution: <p>Q and S are a pair, so they take Monday and Tuesday, or Tuesday and Wednesday, or Wednesday and Thursday. In the first case, R would have Wednesday and P Thursday, but P has to come before R. In the second, R would be left with Monday or Thursday. So it&rsquo;s the third: P, R, Q, S. <strong>Check:</strong> R on Tuesday, P before R, and S right after Q. All three fit.</p>,
  },
  {
    id: "p2-9", part: "aptitude",
    statement: (
      <>
        A family earned ₹40,000 a month last year, and earns ₹50,000 now. The table shows what share of it goes where, in percent. Which amount grew by the smallest percentage?
        <RowTable name="Shares" cols="item before now" rows="rent 30 28 | food 25 22 | travel 15 18 | savings 30 32" accent={LIME} />
      </>
    ),
    options: opts("rent", "food", "travel", "savings"),
    verify: "B",
    solution: <p>In rupees: rent from 12,000 to 14,000, food from 10,000 to 11,000, travel from 6,000 to 9,000, and savings from 12,000 to 16,000. That&rsquo;s 16.7%, 10%, 50% and 33.3%. <strong>Check:</strong> you only need the shares. The income grew by 25% for all, so the smallest growth belongs to the smallest ratio of now to before: <M>{r`\tfrac{22}{25} = 0.88`}</M>. And although its share fell, more money is spent on food than before.</p>,
  },
  {
    id: "p2-10", part: "aptitude",
    statement: <>Two circles have the same centre. A chord of the larger one is 12 cm long and just touches the smaller one. How large is the area between the two circles?</>,
    options: opts(<><M>{r`36\pi`}</M> cm²</>, <><M>{r`72\pi`}</M> cm²</>, <><M>{r`144\pi`}</M> cm²</>, "It depends on the two circles."),
    verify: "A",
    solution: <p>Draw the radius <M>r</M> of the small circle to the point where the chord touches it, and the radius <M>R</M> of the large one to the end of the chord. They make a right angle with half the chord: <M>{r`R^2 - r^2 = 6^2`}</M>. The area is <M>{r`\pi R^2 - \pi r^2 = 36\pi`}</M>. <strong>Check:</strong> if the small circle shrinks to a point, the chord becomes a diameter, and the area is that of a circle with radius 6. Same answer.</p>,
  },

  // ---- one mark: one right choice
  {
    id: "p2-11", part: "probability", from: P.poisson,
    statement: <>A machine leaves 2 flaws in every 10 metres of cloth on average, scattered at random. How likely is exactly one flaw in a piece of 15 metres?</>,
    options: opts(<M>{r`e^{-3}`}</M>, <M>{r`2e^{-2}`}</M>, <M>{r`3e^{-3}`}</M>, <M>{r`\tfrac32\,e^{-3/2}`}</M>),
    verify: "C",
    solution: <p>For 15 metres, the mean is 3. The Poisson chance of 1 is <M>{r`\tfrac{3^1 e^{-3}}{1!} = 3e^{-3} \approx 0.15`}</M>. <strong>Check:</strong> <M>{r`2e^{-2}`}</M> is the answer for 10 metres, and <M>{r`e^{-3}`}</M> is the chance of no flaw at all. Rescale the mean first, always.</p>,
  },
  {
    id: "p2-12", part: "code", from: [P.lists, P.loops],
    statement: <>What does this print?</>,
    code: `d = {}
for c in "mississippi":
    d[c] = d.get(c, 0) + 1
print(sorted(d, key=lambda k: (-d[k], k)))`,
    options: opts(<code>{"['i', 'm', 'p', 's']"}</code>, <code>{"['i', 's', 'p', 'm']"}</code>, <code>{"['s', 'i', 'p', 'm']"}</code>, <code>{"['m', 'p', 'i', 's']"}</code>),
    verify: "B",
    solution: <p>The counts are m 1, i 4, s 4 and p 2. The minus puts large counts first. Between i and s, both with 4, the letter decides: i comes before s. Then p, then m. <strong>Check:</strong> sorting a dictionary gives its keys, not its counts. A key made of two parts is compared part by part.</p>,
  },
  {
    id: "p2-13", part: "algebra", from: P.matrix,
    statement: <><M>A</M> and <M>B</M> are symmetric matrices of the same size. Which of these is always symmetric?</>,
    options: opts(<M>{r`AB`}</M>, <M>{r`AB - BA`}</M>, <M>{r`AB + BA`}</M>, <M>{r`A^2 B`}</M>),
    verify: "C",
    solution: <p>Transposing turns a product round: <M>{r`(AB)^\top = B^\top A^\top = BA`}</M>. So <M>{r`(AB + BA)^\top = BA + AB`}</M>, the same matrix. <strong>Check:</strong> the difference becomes <M>{r`BA - AB`}</M>, its own negative, so it&rsquo;s skew-symmetric. And <M>{r`AB`}</M> is symmetric only if <M>A</M> and <M>B</M> commute.</p>,
  },
  {
    id: "p2-14", part: "data", from: P.scale,
    statement: <>In a column with 1,000 values, a typing error makes the largest one a thousand times as large. Which way of scaling changes the results for the other 999 values the least?</>,
    options: opts("subtract the median, divide by the interquartile range", "subtract the mean, divide by the standard deviation", "min-max scaling to the range from 0 to 1", "divide by the largest value"),
    verify: "A",
    solution: <p>The median and the quartiles only depend on the order of the values, and the largest one stays the largest. So nothing changes at all. The mean and the standard deviation are both dragged along. With min-max scaling and with the largest value as the divisor, the other 999 are squeezed into a tiny strip near 0. <strong>Check:</strong> 1, 2, 3, 4, 5 has the median 3. So does 1, 2, 3, 4, 5000, but its mean is 1,002.</p>,
  },
  {
    id: "p2-15", part: "learning", from: P.hier,
    statement: (
      <>
        One cluster holds A and B, another holds C and D. The table gives the distances between their points. How far apart are the clusters by single, complete and average linkage, in this order?
        <RowTable name="Distances" cols="from C D" rows="A 2 7 | B 4 5" accent={LIME} />
      </>
    ),
    options: opts("7, 2 and 4.5", "2, 5 and 4.5", "2, 7 and 4", "2, 7 and 4.5"),
    verify: "D",
    solution: <p>Single linkage takes the smallest of the four distances, 2. Complete linkage takes the largest, 7. The average is <M>{r`\tfrac{2 + 7 + 4 + 5}{4} = 4.5`}</M>. <strong>Check:</strong> the average always lies between the other two. The distance inside a cluster, from A to B, plays no part.</p>,
  },
  {
    id: "p2-16", part: "probability", from: P.normal,
    statement: <>Heights are normally distributed with the mean 170 cm. About 16% of the people are taller than 178 cm. What&rsquo;s the standard deviation, roughly?</>,
    options: opts("4 cm", "5 cm", "8 cm", "16 cm"),
    verify: "C",
    solution: <p>About 68% lie within one standard deviation of the mean. The other 32% are split between both sides, 16% on each. So 178 is one standard deviation above 170: 8 cm. <strong>Check:</strong> with 4 cm, 178 would be two standard deviations up, and only about 2.5% would be taller.</p>,
  },
  {
    id: "p2-17", part: "code", from: P.linked,
    statement: <>A singly linked list keeps a pointer to its first node and one to its last. Which operation still takes longer when the list gets longer?</>,
    options: opts("inserting a node at the front", "removing the first node", "adding a node at the end", "removing the last node"),
    verify: "D",
    solution: <p>After removing the last node, the one before it becomes the last. But nothing points backwards, so you have to walk through the whole list to find it. The other three only touch the ends. <strong>Check:</strong> with a pointer back from every node, a doubly linked list does all four in constant time.</p>,
  },
  {
    id: "p2-18", part: "calculus", from: P.integ,
    statement: <>What&rsquo;s <M>{r`\displaystyle\int_{-1}^{1} \left(x^3 \cos x + x^2\right) dx`}</M>?</>,
    options: opts(<M>0</M>, <M>{r`\tfrac13`}</M>, <M>{r`\tfrac23`}</M>, <M>{r`\tfrac43`}</M>),
    verify: "C",
    solution: <p><M>{r`x^3 \cos x`}</M> is odd (odd times even), so its two halves cancel. That leaves <M>{r`\int_{-1}^1 x^2\,dx = 2 \cdot \tfrac13 = \tfrac23`}</M>. <strong>Check:</strong> whenever the interval is symmetric around 0, look for odd parts before you calculate anything. The first term would have taken three rounds of integration by parts.</p>,
  },
  {
    id: "p2-19", part: "code", from: P.growth,
    statement: <>An algorithm needs <M>{r`T(n) = 3\,T(n/2) + n`}</M> steps. How fast does that grow?</>,
    options: opts(<M>{r`\Theta(n \log n)`}</M>, <M>{r`\Theta(n^{\log_2 3})`}</M>, <M>{r`\Theta(n^2)`}</M>, <M>{r`\Theta(n^{\log_3 2})`}</M>),
    verify: "B",
    solution: <p>On each level there are three times as many pieces, half as large. So the work grows by <M>{r`\tfrac32`}</M> from level to level, and the last level decides: <M>{r`3^{\log_2 n} = n^{\log_2 3} \approx n^{1.58}`}</M>. <strong>Check:</strong> with two halves it would be <M>{r`n \log n`}</M>, and with four it would be <M>{r`n^2`}</M>. Three has to lie in between.</p>,
  },
  {
    id: "p2-20", part: "reasoning", from: P.abeta,
    statement: <>Alpha-beta pruning reaches a node where <em>max</em> moves, with <M>{r`\alpha = 5`}</M> and <M>{r`\beta = 8`}</M>. Its first child turns out to be worth 9. What happens?</>,
    options: opts("It skips the rest. The min player above already has something worth 8, and won’t come this way.", "It skips the rest. 9 is better than 5, so there can’t be a better move.", "It goes on, because a later child could be worth more than 9.", "It goes on, because only a node where min moves may skip children."),
    verify: "A",
    solution: <p>This node is worth at least 9 now, whatever follows. Somewhere above, min can already hold max to 8, so min will never let the game get here. The remaining children can&rsquo;t change anything. <strong>Check:</strong> a max node stops when its value reaches <M>β</M>, a min node when its value reaches <M>α</M>. A later child may well be worth 20. It just doesn&rsquo;t matter.</p>,
  },
  {
    id: "p2-21", part: "data", from: P.sqlnest,
    statement: (
      <>
        This query is meant to find everybody who isn&rsquo;t anyone&rsquo;s boss. How many rows does it give?
        <RowTable name="Staff" cols="id* boss>" rows="1 NULL | 2 1 | 3 1 | 4 2" accent={LIME} />
      </>
    ),
    code: `SELECT id FROM Staff
WHERE id NOT IN (SELECT boss FROM Staff)`,
    options: opts("0", "2", "3", "4"),
    verify: "A",
    solution: <p>The inner query gives NULL, 1, 1 and 2. For 3, <code>NOT IN</code> asks whether 3 differs from all of them. Does it differ from NULL? That&rsquo;s unknown, and so is the whole condition. No row gets through. <strong>Check:</strong> with <code>WHERE boss IS NOT NULL</code> in the inner query, you get what was meant: 3 and 4. <code>NOT EXISTS</code> doesn&rsquo;t have this trap.</p>,
  },
  {
    id: "p2-22", part: "learning", from: P.folds,
    statement: <>You compare 4 values of a penalty with 3 different kernels, every pair, by 10-fold cross-validation. Then the best pair is trained once more on all rows. How many models are trained altogether?</>,
    options: opts("12", "13", "120", "121"),
    verify: "D",
    solution: <p>There are <M>{r`4 \cdot 3 = 12`}</M> pairs, and each is trained once for every fold: 120. The final training makes 121. <strong>Check:</strong> the 120 models are all thrown away. They only existed to compare the settings.</p>,
  },
  {
    id: "p2-23", part: "algebra", from: P.lu,
    statement: <>Elimination on a 3 by 3 matrix <M>A</M> needed one swap of two rows, and gave <M>{r`PA = LU`}</M>. <M>L</M> has ones on its diagonal, and <M>U</M> has 2, 3 and −1. What&rsquo;s <M>{r`\det A`}</M>?</>,
    options: opts(<M>{r`-6`}</M>, <M>{r`-4`}</M>, <M>4</M>, <M>6</M>),
    verify: "D",
    solution: <p><M>{r`\det L = 1`}</M> and <M>{r`\det U = 2 \cdot 3 \cdot (-1) = -6`}</M>. The swap gives <M>{r`\det P = -1`}</M>. So <M>{r`-\det A = -6`}</M>, and <M>{r`\det A = 6`}</M>. <strong>Check:</strong> every swap turns the sign round. With two swaps, it would be −6.</p>,
  },
  // ---- one mark: several can be right
  {
    id: "p2-24", part: "probability", many: true, from: P.ci,
    statement: <>From 40 values, somebody works out a 95% <M>t</M>-interval for the mean: from 4.1 to 5.3. Which are true?</>,
    options: opts("The mean of the 40 values is 4.7.", "About 95% of the 40 values lie between 4.1 and 5.3.", "From the same values, a 99% interval would be wider.", "A two-sided test at the 5% level would reject a true mean of 5."),
    verify: "A, C",
    solution: <p>The interval reaches equally far to both sides of the sample mean, so that&rsquo;s 4.7. To be right more often, it has to be wider. <strong>Check:</strong> B mixes up the values and their mean. The mean is far steadier than single values, so most of the 40 lie outside. And D is the wrong way round: 5 lies inside the interval, so the test doesn&rsquo;t reject it.</p>,
  },
  {
    id: "p2-25", part: "code", many: true, from: P.graph,
    statement: <>An undirected graph has 5 nodes, no loops and no double edges. Which of these can be the degrees of its nodes?</>,
    options: opts("3, 3, 2, 2, 2", "3, 3, 3, 2, 2", "4, 4, 4, 1, 1", "4, 2, 2, 2, 2"),
    verify: "A, D",
    solution: <p>Every edge counts at two nodes, so the sum has to be even. That rules out B, with 13. In C, three nodes are joined to all others. Then every node has at least three neighbours, so there can&rsquo;t be a 1. <strong>Check:</strong> A is a ring of five with one extra edge, and D is two triangles that share a node.</p>,
  },
  {
    id: "p2-26", part: "data", many: true, from: P.cubes,
    statement: <>A table holds the total sales for every month and city. Cities belong to countries, and months to years. Which totals can you work out from this table alone?</>,
    options: opts("for every year and city", "for every month and country", "for every day and city", "for every month, over all cities"),
    verify: "A, B, D",
    solution: <p>Moving up a hierarchy, or dropping a dimension, only means adding up numbers that you already have. That&rsquo;s a roll-up. C goes down to the days, and a monthly total doesn&rsquo;t say how it was spread over them. <strong>Check:</strong> rolling up works because totals can be added. With stored medians instead, not even A would work.</p>,
  },
  {
    id: "p2-27", part: "algebra", many: true, from: P.quad,
    statement: <>For which of these values of <M>k</M> is <M>{r`x^2 + 4xy + ky^2`}</M> positive for every <M>{r`(x, y) \ne (0, 0)`}</M>?</>,
    options: opts("3", "4", "5", "8"),
    verify: "C, D",
    solution: <p>Complete the square: <M>{r`(x + 2y)^2 + (k - 4)y^2`}</M>. That&rsquo;s positive everywhere else only if <M>{r`k > 4`}</M>. <strong>Check:</strong> for <M>{r`k = 4`}</M>, the point (2, −1) gives 0, so it&rsquo;s only semidefinite. The determinant of <M>{r`\begin{pmatrix}1&2\\2&k\end{pmatrix}`}</M> is <M>{r`k - 4`}</M>, which says the same.</p>,
  },
  {
    id: "p2-28", part: "reasoning", many: true, from: P.pred,
    statement: <>Which formulas say &ldquo;Only members may vote&rdquo;?</>,
    options: opts(<Fo>{"all x (Vote(x) -> Member(x))"}</Fo>, <Fo>{"all x (Member(x) -> Vote(x))"}</Fo>, <Fo>{"~some x (Vote(x) & ~Member(x))"}</Fo>, <Fo>{"all x (Vote(x) & Member(x))"}</Fo>),
    verify: "A, C",
    solution: <p>&ldquo;Only members&rdquo; doesn&rsquo;t promise that every member may vote. It says that whoever may vote is a member: A. C says the same from the other side: there&rsquo;s nobody who may vote without being a member. <strong>Check:</strong> B is &ldquo;all members may vote&rdquo;. D claims that everybody in the world is a member and may vote.</p>,
  },
  {
    id: "p2-29", part: "calculus", many: true, from: P.limit,
    statement: <>Which of these have a finite limit for <M>{r`x \to 0`}</M>?</>,
    options: opts(<M>{r`\dfrac{1 - \cos x}{x}`}</M>, <M>{r`e^{1/x}`}</M>, <M>{r`\dfrac1x - \dfrac1{\sin x}`}</M>, <M>{r`\dfrac{|1 + x| - 1}{|x|}`}</M>),
    verify: "A, C",
    solution: <p>A: the top shrinks like <M>{r`\tfrac{x^2}{2}`}</M>, so the quotient tends to 0. C: put it over one denominator, <M>{r`\tfrac{\sin x - x}{x \sin x} \approx \tfrac{-x^3/6}{x^2}`}</M>, and that tends to 0 as well. B grows without end from the right and tends to 0 from the left. D is <M>{r`\tfrac{x}{|x|}`}</M> near 0: 1 on the right, −1 on the left. <strong>Check:</strong> in C, both terms explode, but at the same speed. &ldquo;Infinity minus infinity&rdquo; can be anything, so you have to combine them first.</p>,
  },
  // ---- one mark: a number
  {
    id: "p2-30", part: "probability", from: P.expect,
    statement: <>Eight people, among them Ann and Ben, line up in a random order. How many people stand between Ann and Ben, on average?</>,
    answer: r`2`, verify: "2",
    solution: <p>Ask each of the other six: do you stand between them? Of three people, each is in the middle equally often, so the chance is <M>{r`\tfrac13`}</M>. The means add up: <M>{r`6 \cdot \tfrac13 = 2`}</M>. <strong>Check:</strong> with three people altogether, it&rsquo;s <M>{r`\tfrac13`}</M>. That&rsquo;s right, because in two of the six orders the third person stands in the middle.</p>,
  },
  {
    id: "p2-31", part: "probability", from: P.clt,
    statement: <>48 independent numbers are drawn evenly from the interval between 0 and 1. How likely is it, approximately, that their sum is above 26? The normal CDF has <M>{r`\Phi(1) = 0.8413`}</M> and <M>{r`\Phi(2) = 0.9772`}</M>. Give two decimals.</>,
    answer: r`0.16`, verify: "0.16",
    solution: <p>Each has the mean <M>{r`\tfrac12`}</M> and the variance <M>{r`\tfrac1{12}`}</M>. The sum has the mean 24 and the variance 4, so 26 is one standard deviation above: <M>{r`1 - 0.8413 \approx 0.16`}</M>. <strong>Check:</strong> variances add up, standard deviations don&rsquo;t. The standard deviation of the sum is <M>{r`\sqrt{48/12} = 2`}</M>.</p>,
  },
  {
    id: "p2-32", part: "code", from: P.queues,
    statement: <>A queue lives in a circular array with 8 places, numbered from 0 to 7. Its front is at place 6, and it holds 5 items. At which place does the next item go in?</>,
    answer: r`3`, verify: "3",
    solution: <p><M>{r`(6 + 5) \bmod 8 = 3`}</M>. <strong>Check:</strong> the items stand at 6, 7, 0, 1 and 2, and the next free place is 3.</p>,
  },
  {
    id: "p2-33", part: "learning", from: P.metrics,
    statement: <>A filter marks 40 messages as spam, and 30 of them really are. It misses 20 spam messages. What&rsquo;s its F1 score? Give two decimals.</>,
    answer: r`0.67`, verify: "0.67",
    solution: <p>The precision is <M>{r`\tfrac{30}{40} = 0.75`}</M> and the recall <M>{r`\tfrac{30}{50} = 0.6`}</M>. In one go: <M>{r`F_1 = \tfrac{2 \cdot 30}{2 \cdot 30 + 10 + 20} = \tfrac{60}{90} \approx 0.67`}</M>. <strong>Check:</strong> it lies between the two, a little nearer to the smaller one. The plain average would be 0.675.</p>,
  },
  {
    id: "p2-34", part: "data", from: P.sqlone,
    statement: (
      <>
        Which number does this query give?
        <RowTable name="Results" cols="id* grade" rows="1 8 | 2 NULL | 3 5 | 4 8 | 5 NULL | 6 2" accent={LIME} />
      </>
    ),
    code: `SELECT COUNT(*) - COUNT(grade) + COUNT(DISTINCT grade) FROM Results`,
    answer: r`5`, verify: "5",
    solution: <p><code>COUNT(*)</code> counts rows: 6. <code>COUNT(grade)</code> skips the NULLs: 4. <code>COUNT(DISTINCT grade)</code> counts the different grades, again without NULL: 8, 5 and 2 are 3. So <M>{r`6 - 4 + 3 = 5`}</M>. <strong>Check:</strong> the first two together count the missing grades, 2.</p>,
  },
  {
    id: "p2-35", part: "algebra", from: P.eigen,
    statement: <>A 2 by 2 matrix <M>A</M> has the trace 7 and the determinant 10. What&rsquo;s the trace of <M>{r`A^2`}</M>?</>,
    answer: r`29`, verify: "29",
    solution: <p>The eigenvalues add up to 7 and multiply to 10: 2 and 5. Those of <M>{r`A^2`}</M> are 4 and 25: 29. <strong>Check:</strong> without finding them, <M>{r`(\lambda_1 + \lambda_2)^2 - 2\lambda_1 \lambda_2 = 49 - 20 = 29`}</M>.</p>,
  },

  // ---- two marks: one right choice
  {
    id: "p2-36", part: "probability", from: P.cond,
    statement: <>The number of customers in an hour is Poisson with the mean 6. Each spends an amount with the mean 10 and the standard deviation 4, independently of the others and of how many there are. What&rsquo;s the variance of the income in an hour?</>,
    options: opts("96", "600", "616", "696"),
    verify: "D",
    solution: (
      <>
        <p>Two things vary: what the customers spend, and how many come. For <M>N</M> customers, the income has the mean <M>{r`10N`}</M> and the variance <M>{r`16N`}</M>. The total variance is</p>
        <MathBlock>{r`E[16N] + \operatorname{Var}(10N) = 16 \cdot 6 + 100 \cdot 6 = 696.`}</MathBlock>
        <p><strong>Check:</strong> with exactly 6 customers every hour, only 96 would be left. If everybody spent exactly 10, it would be 600.</p>
      </>
    ),
  },
  {
    id: "p2-37", part: "code", from: [P.scope, P.names],
    statement: <>What does this print?</>,
    code: `fs = []
for i in range(3):
    fs.append(lambda x, k=i: x * i + k)
print([f(2) for f in fs])`,
    options: opts(<code>[0, 2, 4]</code>, <code>[0, 3, 6]</code>, <code>[4, 5, 6]</code>, <code>[6, 6, 6]</code>),
    verify: "C",
    solution: <p>The default <code>k=i</code> is worked out when the function is made, so the three functions keep 0, 1 and 2. But the <code>i</code> in the body is looked up when the function is <em>called</em>. By then the loop is over, and <code>i</code> is 2 for all of them: <M>{r`2 \cdot 2 + 0`}</M>, <M>{r`2 \cdot 2 + 1`}</M> and <M>{r`2 \cdot 2 + 2`}</M>. <strong>Check:</strong> if both were fixed early, you&rsquo;d get <code>[0, 3, 6]</code>, and if both were looked up late, <code>[6, 6, 6]</code>.</p>,
  },
  {
    id: "p2-38", part: "learning", from: P.lda,
    statement: <>Two classes have the means (4, 2) and (1, 1), and the scatter within the classes is <M>{r`S_W = \begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M>. Along which direction does Fisher&rsquo;s discriminant project the points?</>,
    options: opts("(2, −1)", "(3, 1)", "(7, 4)", "(4, 5)"),
    verify: "A",
    solution: (
      <>
        <p>The direction is <M>{r`S_W^{-1}(\mathbf m_1 - \mathbf m_2)`}</M>. The determinant is 1, so the inverse is quick:</p>
        <MathBlock>{r`\begin{pmatrix}1&-1\\-1&2\end{pmatrix}\begin{pmatrix}3\\1\end{pmatrix} = \begin{pmatrix}2\\-1\end{pmatrix}.`}</MathBlock>
        <p><strong>Check:</strong> multiply back: <M>{r`S_W (2, -1) = (3, 1)`}</M>, the difference of the means. If you forget the inverse, you get <M>{r`S_W (3, 1) = (7, 4)`}</M>. And (3, 1) alone ignores that the two features move together.</p>
      </>
    ),
  },
  {
    id: "p2-39", part: "data", from: P.split,
    statement: <>A table with the columns A, B, C, D and E has the dependencies <Fds>{"A -> B, BC -> D, D -> E"}</Fds>. It&rsquo;s split into one table with A, B and C, and one with A, C, D and E. What&rsquo;s true?</>,
    options: opts("No information is lost, and no dependency either.", "No information is lost, but a dependency is.", "Information is lost, but no dependency.", "Both information and a dependency are lost."),
    verify: "B",
    solution: (
      <>
        <p>The parts share A and C. Since A gives B, AC determines the whole first part. So it&rsquo;s a key there, and joining the parts brings back exactly the old rows.</p>
        <p>Now the dependencies. A → B lives in the first part and D → E in the second. For BC → D, though, B and D no longer stand in one table. And from what the parts can check (A → B, AC → D, D → E), it doesn&rsquo;t follow: B and C alone give nothing.</p>
        <p><strong>Check:</strong> to test BC → D now, you&rsquo;d have to join the two tables after every change. That&rsquo;s the price of losing a dependency.</p>
      </>
    ),
  },
  {
    id: "p2-40", part: "calculus", from: P.interval,
    statement: <>What&rsquo;s the largest value of <M>{r`f(x) = x^2 e^{-x}`}</M> on the interval <M>{r`[-1, 3]`}</M>?</>,
    options: opts(<M>1</M>, <M>{r`\tfrac{9}{e^3}`}</M>, <M>{r`\tfrac{4}{e^2}`}</M>, <M>e</M>),
    verify: "D",
    solution: <p><M>{r`f'(x) = x(2 - x)e^{-x}`}</M> is 0 at 0 and at 2. The candidates are these two and the ends: <M>{r`f(0) = 0`}</M>, <M>{r`f(2) = 4/e^2 \approx 0.54`}</M>, <M>{r`f(-1) = e \approx 2.72`}</M> and <M>{r`f(3) = 9/e^3 \approx 0.45`}</M>. The largest is <M>e</M>. <strong>Check:</strong> at 2 there really is a peak, but only a local one. On a closed interval, always test the ends.</p>,
  },
  {
    id: "p2-41", part: "learning", from: P.dtree,
    statement: (
      <>
        A node of a decision tree holds 6 positive and 4 negative rows. The table shows what two possible splits do with them. Which split does each measure prefer?
        <RowTable name="Splits" cols="split left+ left− right+ right−" rows="X 4 0 2 4 | Y 5 1 1 3" accent={LIME} />
      </>
    ),
    options: opts("Both Gini and the error rate prefer X.", "Gini prefers X. For the error rate, they’re equally good.", "Gini prefers Y. For the error rate, they’re equally good.", "Both Gini and the error rate prefer Y."),
    verify: "B",
    solution: (
      <>
        <p>Errors: X leaves 0 and 2 rows in the minority, Y leaves 1 and 1. Both get 2 of 10 wrong. Now Gini, weighted by size:</p>
        <MathBlock>{r`X:\ 0.4 \cdot 0 + 0.6 \cdot \tfrac49 \approx 0.27, \qquad Y:\ 0.6 \cdot \tfrac{5}{18} + 0.4 \cdot \tfrac38 \approx 0.32.`}</MathBlock>
        <p>Smaller is better, so Gini takes X.</p>
        <p><strong>Check:</strong> X makes one group perfectly pure. Gini rewards that, and the error rate doesn&rsquo;t notice. That&rsquo;s why trees are grown with Gini or entropy.</p>
      </>
    ),
  },
  {
    id: "p2-42", part: "code", from: P.floyd,
    statement: (
      <>
        The Floyd-Warshall algorithm runs on this graph. In round 1 it allows node 1 as a stop on the way, and in round 2 also node 2. Which distance from 3 to 4 stands in the table after round 1, and which after round 2?
        <GraphDraw g="1>2:4 1>4:8 2>4:3 3>1:2 3>4:12" at={{ 1: [0, 0], 2: [1.5, 0], 3: [0, 1.3], 4: [1.5, 1.3] }} unit={100} label="1 to 2 costs 4, 1 to 4 costs 8, 2 to 4 costs 3, 3 to 1 costs 2 and 3 to 4 costs 12" accent={LIME} />
      </>
    ),
    options: opts("12, then 10", "12, then 9", "10, then 9", "10, then 10"),
    verify: "C",
    solution: <p>Round 1 compares the direct 12 with the way over 1: <M>{r`2 + 8 = 10`}</M>. It also finds 3 to 2 over 1, for <M>{r`2 + 4 = 6`}</M>. Round 2 compares 10 with the way over 2: <M>{r`6 + 3 = 9`}</M>. <strong>Check:</strong> the way 3, 1, 2, 4 has two stops, and round 2 only adds up two numbers from the table. The first stop is already inside the 6.</p>,
  },
  {
    id: "p2-43", part: "probability", from: P.expo,
    statement: <>Two machines break down independently. The time until it happens is exponential for both, with the mean 3 years for the first and 6 years for the second. How likely is it that the first one breaks down first, and how long does it take on average until one of them does?</>,
    options: opts(<><M>{r`\tfrac13`}</M>, and 2 years</>, <><M>{r`\tfrac23`}</M>, and 2 years</>, <><M>{r`\tfrac23`}</M>, and 3 years</>, <><M>{r`\tfrac12`}</M>, and 4.5 years</>),
    verify: "B",
    solution: <p>Work with rates: <M>{r`\tfrac13`}</M> and <M>{r`\tfrac16`}</M> a year. Together, something breaks at the rate <M>{r`\tfrac12`}</M>, so after 2 years on average. The first machine is behind it in proportion to its rate: <M>{r`\tfrac{1/3}{1/2} = \tfrac23`}</M>. <strong>Check:</strong> the first breakdown has to come sooner than 3 years on average, because even the first machine alone wouldn&rsquo;t last longer. Rates add up, means don&rsquo;t.</p>,
  },
  {
    id: "p2-44", part: "learning", from: [P.nets, P.quad],
    statement: <>A tiny network without any activation computes <M>{r`\hat y = w_2 w_1 x`}</M>. It&rsquo;s trained on a single case, <M>{r`x = 1`}</M> with <M>{r`y = 1`}</M>, and the loss is <M>{r`\tfrac12(\hat y - y)^2`}</M>. What&rsquo;s the point <M>{r`w_1 = w_2 = 0`}</M> for this loss?</>,
    options: opts("a local minimum", "a local maximum", "a saddle point", "a point where the gradient isn’t 0"),
    verify: "C",
    solution: (
      <>
        <p>The loss is <M>{r`L = \tfrac12(w_1 w_2 - 1)^2`}</M>, with the gradient <M>{r`(w_1 w_2 - 1)\,(w_2, w_1)`}</M>. At (0, 0) that&rsquo;s 0, so nothing pulls the weights away. Now walk off in two directions:</p>
        <MathBlock>{r`w_1 = w_2 = t:\ L = \tfrac12(t^2 - 1)^2 < \tfrac12, \qquad w_1 = -w_2 = t:\ L = \tfrac12(t^2 + 1)^2 > \tfrac12.`}</MathBlock>
        <p>Down one way and up the other: a saddle.</p>
        <p><strong>Check:</strong> the second derivatives form <M>{r`\begin{pmatrix}0&-1\\-1&0\end{pmatrix}`}</M>, with the eigenvalues 1 and −1. That&rsquo;s one reason why you never start a network with all weights at 0: it would stay there for ever.</p>
      </>
    ),
  },
  {
    id: "p2-45", part: "reasoning", from: P.velim,
    statement: (
      <>
        All five variables have two values. You want the distribution of E and sum out the others. How many entries does the largest table have that a summation leaves behind, in the order A, B, C, D? And in the order B, C, D, A?
        <NetDraw net="A; B|A; C|A; D|A; E|A" rows=". . . A . . . / B . C . D . E" label="A points at B, C, D and E" accent={LIME} gap={46} />
      </>
    ),
    options: opts("2 and 16", "16 and 2", "16 and 16", "2 and 2"),
    verify: "B",
    solution: <p>A stands in all five tables. If it goes first, they all have to be multiplied, and the result depends on B, C, D and E: <M>{r`2^4 = 16`}</M> entries. If B goes first, only one table contains it, and summing leaves a small table about A alone, with 2 entries. C and D do the same. In the end, A goes and leaves 2 entries about E. <strong>Check:</strong> the answer is the same in both orders, only the work isn&rsquo;t. With twenty children instead of four, it&rsquo;s a million against two.</p>,
  },
  {
    id: "p2-46", part: "data", from: [P.bplus, P.index],
    statement: <>A B+ tree has three levels, with the leaves. Every leaf is full, holds 50 keys and points to the next one. The rows themselves are scattered over a file, so each has to be fetched from a block of its own. A query asks for 420 neighbouring keys. How many blocks does it read at most?</>,
    options: opts("12", "422", "431", "432"),
    verify: "D",
    solution: (
      <>
        <p>Two reads lead from the root to the first leaf. Then the query walks along the leaves. 420 keys fill at least 9 leaves (<M>{r`8 \cdot 50 < 420`}</M>). But if they start with the last key of a leaf, one is used up there, and the other 419 need 9 more: 10 leaves. Then come 420 reads for the rows:</p>
        <MathBlock>{r`2 + 10 + 420 = 432.`}</MathBlock>
        <p><strong>Check:</strong> nearly all of the work is fetching the rows. If the file were sorted by this key, neighbouring rows would share blocks, and most of it would disappear.</p>
      </>
    ),
  },
  {
    id: "p2-47", part: "algebra", from: [P.diag, P.eigen],
    statement: <>A square matrix satisfies <M>{r`A^2 = 5A - 6I`}</M>. What&rsquo;s its inverse?</>,
    options: opts(<M>{r`\tfrac16(A - 5I)`}</M>, <M>{r`\tfrac16(5I - A)`}</M>, <M>{r`\tfrac16(5A - I)`}</M>, <M>{r`5I - 6A`}</M>),
    verify: "B",
    solution: <p>Bring the identity to one side: <M>{r`6I = 5A - A^2 = A(5I - A)`}</M>. Divide by 6, and you can read off what <M>A</M> has to be multiplied by to give <M>I</M>. <strong>Check:</strong> the equation only allows the eigenvalues 2 and 3. For 2, the formula gives <M>{r`\tfrac{5 - 2}{6} = \tfrac12`}</M>, and for 3 it gives <M>{r`\tfrac13`}</M>. That&rsquo;s right for an inverse, and none of the other formulas does it.</p>,
  },
  // ---- two marks: several can be right
  {
    id: "p2-48", part: "probability", many: true, from: [P.test, P.ztest],
    statement: <>Which are true about testing a hypothesis?</>,
    options: opts("With more data and the same level, a real effect is missed less often.", "Going from the 5% level to the 1% level, with the same data, a real effect is missed more often.", "With ten times as much data, a true null hypothesis is rejected less often at the 5% level.", "Of two studies, the one with the smaller p-value has found the larger effect."),
    verify: "A, B",
    solution: <p>More data makes the estimate steadier, so a real effect stands out more clearly: A. A stricter level asks for stronger evidence, and a real effect fails to give it more often: B. <strong>Check:</strong> C is wrong because the level <em>is</em> the chance of rejecting a true null hypothesis. It stays at 5%, however much data you have. And D ignores the size of the study: a tiny effect in a huge study can have a tiny p-value.</p>,
  },
  {
    id: "p2-49", part: "code", many: true, from: [P.simple, P.quick, P.heaps],
    statement: <>A list of a million different numbers is almost sorted: each one is at most 5 places away from where it belongs. Which are true?</>,
    options: opts("Insertion sort takes time proportional to the length of the list.", "Merge sort takes time proportional to the length of the list.", "Quicksort that always takes the first item as its pivot gets close to its worst case.", "With a min-heap that never holds more than 6 numbers, you can sort it in one pass."),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: insertion sort only moves an item past those that are out of order with it, and there are never more than a few. C: the first item is always among the smallest that are left, so each round takes off only a handful. D: the smallest number of all is among the first 6. Take it out, put the next one in, and the same is true again.</p>
        <p><strong>Check:</strong> B is wrong because merge sort doesn&rsquo;t notice any order. It always cuts down to single items and joins them over about 20 levels.</p>
      </>
    ),
  },
  {
    id: "p2-50", part: "learning", many: true, from: [P.ridge, P.proj],
    statement: <>A least squares model with an intercept and 3 features is fitted to 20 rows. The columns of <M>X</M> are independent, and <M>{r`H = X(X^\top X)^{-1}X^\top`}</M> turns the targets into the predictions. Which are true?</>,
    options: opts(<><M>H</M> has an inverse.</>, <>The trace of <M>H</M> is 4.</>, "The residuals add up to 0.", <>If you fit the same features to the <em>predictions</em>, you get the predictions back.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p><M>H</M> projects <M>{r`\mathbb R^{20}`}</M> onto the space of the 4 columns. The trace of a projection is the dimension it projects on: 4. The residuals are perpendicular to every column, and one of the columns is all ones: so they add up to 0. And <M>{r`H^2 = H`}</M>: what already lies in the space stays where it is.</p>
        <p><strong>Check:</strong> A can&rsquo;t be, because 16 of the 20 directions are flattened to 0. Many different targets lead to the same predictions.</p>
      </>
    ),
  },
  {
    id: "p2-51", part: "data", many: true, from: [P.division, P.tuples],
    statement: (
      <>
        <code>Supplies</code> says which supplier delivers which part. You want the suppliers who deliver <em>every</em> red part. Which queries are right, whatever stands in the tables?
        <Tables>
          <RowTable name="Supplies" cols="s p" rows="s1 1 | s1 2 | s2 1" accent={LIME} />
          <RowTable name="Part" cols="p* colour" rows="1 red | 2 red | 3 blue" accent={LIME} />
        </Tables>
      </>
    ),
    options: opts(
      <Alg>{"Supplies ÷ π[p](σ[colour = 'red'](Part))"}</Alg>,
      <Alg>{"{ x.s | x ∈ Supplies ∧ ∀q ∈ Part (q.colour = 'red' ∧ ∃y ∈ Supplies (y.s = x.s ∧ y.p = q.p)) }"}</Alg>,
      <Alg>{"π[s](Supplies) − π[s]((π[s](Supplies) × π[p](σ[colour = 'red'](Part))) − Supplies)"}</Alg>,
      <Alg>{"{ x.s | x ∈ Supplies ∧ ∀q ∈ Part (q.colour = 'red' ⇒ ∃y ∈ Supplies (y.s = x.s ∧ y.p = q.p)) }"}</Alg>,
    ),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is division, made for &ldquo;every&rdquo;. C builds it by hand: pair each supplier with each red part, take away the pairs that exist, and whoever is left over has a gap. Remove those. D says it word for word: for every part, <em>if</em> it&rsquo;s red, then this supplier delivers it.</p>
        <p>B has &ldquo;and&rdquo; in place of &ldquo;if&rdquo;. It demands that every part <em>is</em> red and is delivered. One blue part, and nobody qualifies.</p>
        <p><strong>Check:</strong> for the tables above, A, C and D give s1, and B gives nothing. &ldquo;For all&rdquo; goes with an implication, &ldquo;there is&rdquo; goes with &ldquo;and&rdquo;.</p>
      </>
    ),
  },
  {
    id: "p2-52", part: "code", many: true, from: P.objects,
    statement: <>This code runs. Which expressions are <code>True</code> afterwards?</>,
    code: `class Box:
    seen = []
    count = 0
    def __init__(self, x):
        self.seen.append(x)
        self.count += 1

p = Box(1)
q = Box(2)`,
    options: opts(<code>Box.count == 2</code>, <code>p.seen == [1, 2]</code>, <code>q.count == 1</code>, <code>p.seen is q.seen</code>),
    verify: "B, C, D",
    solution: <p><code>self.seen.append(x)</code> finds the one list that belongs to the class, and changes it. So both boxes share it. <code>self.count += 1</code> reads the 0 of the class, but then it <em>assigns</em>, and an assignment to <code>self</code> makes a new attribute on that object. <strong>Check:</strong> so <code>Box.count</code> is still 0, and each box has its own 1. Changing something is shared, assigning isn&rsquo;t.</p>,
  },
  {
    id: "p2-53", part: "learning", many: true, from: P.kmeans,
    statement: <>Which are true about <M>k</M>-means and <M>k</M>-medoids?</>,
    options: opts(<>In <M>k</M>-means, every centre is one of the data points.</>, <>With other starting centres, <M>k</M>-means can end with other clusters.</>, <>In <M>k</M>-means, the sum of the squared distances never rises from one round to the next.</>, <><M>k</M>-medoids works if you only know the distances between the points, and not where they are.</>),
    verify: "B, C, D",
    solution: <p>B: it only finds a <em>local</em> optimum, and which one depends on the start. C: assigning to the nearest centre can&rsquo;t make the sum larger, and neither can moving a centre to the mean. D: a medoid is one of the points, so a table of distances is all you need. <strong>Check:</strong> A is what medoids do. The mean of 1 and 4 is 2.5, and there&rsquo;s no point there.</p>,
  },
  {
    id: "p2-54", part: "algebra", many: true, from: [P.rank, P.systems],
    statement: <><M>A</M> is a 3 by 5 matrix with rank 3. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf b`}</M> has a solution for every <M>{r`\mathbf b`}</M>.</>, <><M>{r`A\mathbf x = \mathbf b`}</M> has at most one solution.</>, <><M>{r`AA^\top`}</M> has an inverse.</>, <><M>{r`A^\top A`}</M> has an inverse.</>),
    verify: "A, C",
    solution: <p>The columns span a space of dimension 3, and that&rsquo;s all of <M>{r`\mathbb R^3`}</M>: A. But the null space has the dimension <M>{r`5 - 3 = 2`}</M>, so every solution comes with infinitely many others: B is wrong. Both products have the rank of <M>A</M>, which is 3. <M>{r`AA^\top`}</M> is 3 by 3, so that&rsquo;s full. <M>{r`A^\top A`}</M> is 5 by 5, so it isn&rsquo;t. <strong>Check:</strong> take <M>{r`A = (I \mid 0)`}</M>. Then <M>{r`AA^\top = I`}</M>, and <M>{r`A^\top A`}</M> has two zeros on its diagonal.</p>,
  },
  {
    id: "p2-55", part: "reasoning", many: true, from: P.dsep,
    statement: (
      <>
        Which independences does this network promise?
        <NetDraw net="A; B; C|AB; D|C; E|B" rows="A . B . / . C . E / . D . ." label="A and B point at C, C at D, and B at E" accent={LIME} />
      </>
    ),
    options: opts(<Ind of="A B" />, <Ind of="A B | D" />, <Ind of="A D | C" />, <Ind of="D E | B" />),
    verify: "A, C, D",
    solution: <p>From A to B, the only way runs through C, where two arrows meet. That blocks it, as long as nobody has seen C or anything below it. D lies below C, so seeing D opens the way: B is wrong. From A to D, the way runs straight through C, and seeing C blocks it. From D to E, it runs over C and B, and B is a fork: seeing it blocks the way. <strong>Check:</strong> think of D as an alarm with two possible causes. Once it rings, ruling out one cause makes the other more likely.</p>,
  },
  {
    id: "p2-56", part: "data", many: true, from: P.findkeys,
    statement: <>A table has the columns A, B, C, D and E, and the dependencies <Fds>{"AB -> C, C -> D, D -> B"}</Fds>. Which of these are candidate keys?</>,
    options: opts("BCE", "ACE", "ABCE", "ADE"),
    verify: "B, D",
    solution: <p>A and E never stand on the right, so they&rsquo;re in every key. Together they give nothing new, so one more column is needed. With C: C → D → B, that&rsquo;s everything. With D: D → B, then AB → C, everything again. With B as well: AB → C → D. So the keys are ABE, ACE and ADE. <strong>Check:</strong> BCE never reaches A. And ABCE does determine everything, but it isn&rsquo;t minimal, because ACE is enough.</p>,
  },
  // ---- two marks: a number
  {
    id: "p2-57", part: "probability", from: [P.shares, P.events],
    statement: <>Each box of cereal holds one of three different toys, each with the same chance. Somebody buys five boxes. How likely is it that they get all three toys? Give two decimals.</>,
    answer: r`0.62`, verify: "0.62",
    solution: (
      <>
        <p>Count the ways in which at least one toy is missing. Without a given toy, there are <M>{r`2^5`}</M> ways. That happens for 3 toys, but the ways with <em>two</em> toys missing are counted twice:</p>
        <MathBlock>{r`3^5 - 3 \cdot 2^5 + 3 \cdot 1 = 243 - 96 + 3 = 150, \qquad \frac{150}{243} \approx 0.62.`}</MathBlock>
        <p><strong>Check:</strong> the other way: the toys come as 3 + 1 + 1 (<M>{r`3 \cdot 20 = 60`}</M> ways) or 2 + 2 + 1 (<M>{r`3 \cdot 30 = 90`}</M> ways). Together 150.</p>
      </>
    ),
  },
  {
    id: "p2-58", part: "probability", from: P.ttest,
    statement: <>Five people take a test before and after a course. Their results change by 2, 0, 3, 1 and 4 points. What&rsquo;s the <M>t</M> statistic for the hypothesis that the course does nothing? Give two decimals.</>,
    answer: r`2.83`, verify: "2.83",
    solution: (
      <>
        <p>These are pairs, so only the differences matter. Their mean is 2, and their squared distances from it add up to <M>{r`0 + 4 + 1 + 1 + 4 = 10`}</M>:</p>
        <MathBlock>{r`s^2 = \frac{10}{4} = 2.5, \qquad t = \frac{2}{\sqrt{2.5 / 5}} = \frac{2}{\sqrt{0.5}} \approx 2.83.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s with 4 degrees of freedom, where 2.78 is the border at the 5% level, two-sided. If you divide by 5 instead of 4, you get 3.16.</p>
      </>
    ),
  },
  {
    id: "p2-59", part: "probability", from: P.chi,
    statement: <>Nine independent values come from a normal distribution with the standard deviation 5. What&rsquo;s the standard deviation of <M>{r`\sum_{i=1}^{9} (X_i - \bar X)^2`}</M>?</>,
    answer: r`100`, verify: "100",
    solution: <p>Divided by <M>{r`\sigma^2 = 25`}</M>, this sum is chi-squared with <M>{r`9 - 1 = 8`}</M> degrees of freedom. Its variance is <M>{r`2 \cdot 8 = 16`}</M>, so its standard deviation is 4. Multiplied by 25 again: 100. <strong>Check:</strong> the mean of the sum is <M>{r`25 \cdot 8 = 200`}</M>. So an estimate of the variance from nine values is off by about half, up or down. That&rsquo;s a lot.</p>,
  },
  {
    id: "p2-60", part: "code", from: [P.bst, P.orders],
    statement: <>The keys 4, 2, 6, 1, 3 and 5 go into an empty binary search tree, in this order. In how many different orders, this one included, could you insert the same keys and get the same tree?</>,
    answer: r`20`, verify: "20",
    solution: <p>4 has to come first. After that, only one thing matters: a key comes after its parent. On the left, 2 comes before 1 and 3: 2 orders. On the right, 6 comes before 5: 1 order. The two sides don&rsquo;t influence each other, so you can mix them freely, in <M>{r`\binom52 = 10`}</M> ways. Together <M>{r`10 \cdot 2 \cdot 1 = 20`}</M>. <strong>Check:</strong> all 720 orders are shared among 132 trees, about 5 for each. A well balanced tree like this one gets far more than its share. That&rsquo;s why random orders rarely give bad trees.</p>,
  },
  {
    id: "p2-61", part: "learning", from: P.nbayes,
    statement: <>Of 10 messages, 4 are spam. &ldquo;Free&rdquo; is in 3 of the 4 spam messages and in 1 of the 6 others. &ldquo;Meeting&rdquo; is in none of the spam messages and in 3 of the 6 others. A new message contains both words. How likely is it to be spam, by naive Bayes? Each word is a yes or no feature. For every class, add 1 to the count of yes and 1 to the count of no. Leave the class shares as they are. Give two decimals.</>,
    answer: r`0.37`, verify: "0.37",
    solution: (
      <>
        <p>With the extra counts, spam has <M>{r`\tfrac{3 + 1}{4 + 2}`}</M> and <M>{r`\tfrac{0 + 1}{4 + 2}`}</M>, the others <M>{r`\tfrac{1 + 1}{6 + 2}`}</M> and <M>{r`\tfrac{3 + 1}{6 + 2}`}</M>:</p>
        <MathBlock>{r`0.4 \cdot \tfrac46 \cdot \tfrac16 \approx 0.0444, \qquad 0.6 \cdot \tfrac28 \cdot \tfrac48 = 0.075.`}</MathBlock>
        <p>So the chance of spam is <M>{r`\tfrac{0.0444}{0.0444 + 0.075} \approx 0.37`}</M>.</p>
        <p><strong>Check:</strong> without the extra counts, the 0 for &ldquo;meeting&rdquo; would rule out spam completely, however suspicious the rest is.</p>
      </>
    ),
  },
  {
    id: "p2-62", part: "data", from: [P.sqljoin, P.algebra],
    statement: <>R has 6 rows. In its column <code>b</code>, 3 of them have the value 1, 2 have the value 2, and one is NULL. S has 6 rows, 2 with the value 1 in <code>b</code>, and 4 with the value 3. How many rows does <code>R FULL OUTER JOIN S ON R.b = S.b</code> have?</>,
    answer: r`13`, verify: "13",
    solution: <p>The value 1 gives <M>{r`3 \cdot 2 = 6`}</M> pairs. Rows without a partner are kept once each: from R, the two with 2 and the one with NULL, and from S, the four with 3. Together <M>{r`6 + 3 + 4 = 13`}</M>. <strong>Check:</strong> an inner join gives 6 rows, a left join 9, a right join 10. And <M>{r`9 + 10 - 6 = 13`}</M>.</p>,
  },
  {
    id: "p2-63", part: "algebra", from: P.proj,
    statement: <>A plane is spanned by the vectors (1, 1, 0) and (0, 1, 1). How far is the point (1, 0, 1) from it? Give two decimals.</>,
    answer: r`1.15`, verify: "1.15",
    solution: (
      <>
        <p>You don&rsquo;t need the projection, only what&rsquo;s perpendicular to the plane. <M>{r`\mathbf n = (1, -1, 1)`}</M> is perpendicular to both vectors. The distance is the part of the point along <M>{r`\mathbf n`}</M>:</p>
        <MathBlock>{r`\frac{|(1, 0, 1) \cdot (1, -1, 1)|}{\sqrt3} = \frac{2}{\sqrt3} \approx 1.15.`}</MathBlock>
        <p><strong>Check:</strong> the nearest point of the plane is <M>{r`(1, 0, 1) - \tfrac23(1, -1, 1) = \left(\tfrac13, \tfrac23, \tfrac13\right)`}</M>. That&rsquo;s a third of each of the two vectors, so it does lie in the plane.</p>
      </>
    ),
  },
  {
    id: "p2-64", part: "reasoning", from: P.gibbs,
    statement: (
      <>
        R says whether it rains, and W whether the grass is wet. You see that it&rsquo;s wet and estimate the chance of rain by likelihood weighting. Of 10 samples, 3 have rain and 7 don&rsquo;t. What&rsquo;s the estimate? Give two decimals.
        <NetTables net="R: .2; W|R: .9 .1" accent={LIME} />
      </>
    ),
    answer: r`0.79`, verify: "0.79",
    solution: <p>W isn&rsquo;t drawn, because it&rsquo;s known. Instead, each sample counts as much as it explains what you&rsquo;ve seen: 0.9 with rain and 0.1 without. So <M>{r`\tfrac{3 \cdot 0.9}{3 \cdot 0.9 + 7 \cdot 0.1} = \tfrac{2.7}{3.4} \approx 0.79`}</M>. <strong>Check:</strong> the exact value is <M>{r`\tfrac{0.2 \cdot 0.9}{0.2 \cdot 0.9 + 0.8 \cdot 0.1} \approx 0.69`}</M>. You&rsquo;d expect 2 samples of 10 with rain, and here there were 3. With more samples, the estimate settles.</p>,
  },
  {
    id: "p2-65", part: "calculus", from: P.integ,
    statement: <>How large is the area between the curves <M>{r`y = x^2`}</M> and <M>{r`y = 2x + 3`}</M>? Give two decimals.</>,
    answer: r`10.67`, verify: "10.67",
    solution: (
      <>
        <p>They meet where <M>{r`x^2 - 2x - 3 = (x - 3)(x + 1) = 0`}</M>, at −1 and 3. In between, the line is on top:</p>
        <MathBlock>{r`\int_{-1}^{3} (2x + 3 - x^2)\,dx = \left[x^2 + 3x - \tfrac{x^3}{3}\right]_{-1}^{3} = 9 + \tfrac53 = \tfrac{32}{3} \approx 10.67.`}</MathBlock>
        <p><strong>Check:</strong> between a parabola with the factor 1 and a line, the area is always <M>{r`\tfrac16`}</M> of the cubed distance of the crossings: <M>{r`\tfrac{4^3}{6} = \tfrac{32}{3}`}</M>.</p>
      </>
    ),
  },
];
